import { Injectable, Logger } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { PrismaService } from '../prisma/prisma.service';
import { PspRegistryService } from '../psp/psp-registry.service';
import { RedisPublisherService } from '../events/redis-publisher.service';
import { WebhooksService } from '../webhooks/webhooks.service';
import type { PspRail } from '../../generated/prisma';
import { reconcilePayment } from './reconcile-payment';

// Rails that use async PSP flows and may have payments stuck in PROCESSING
const ASYNC_RAILS: PspRail[] = ['MPESA', 'ECOCASH', 'CPAY'];

const POLL_AFTER_MS = 10 * 60 * 1000;   // start polling after 10 min (callback should arrive before this)
const TIMEOUT_AFTER_MS = 24 * 60 * 60 * 1000; // escalate for reconciliation after 24 h

@Injectable()
export class PaymentPollerService {
  private readonly logger = new Logger(PaymentPollerService.name);
  private running = false;

  constructor(
    private readonly prisma: PrismaService,
    private readonly pspRegistry: PspRegistryService,
    _publisher: RedisPublisherService,
    private readonly webhooks: WebhooksService,
  ) {}

  @Cron('*/5 * * * *')
  async pollProcessingPayments() {
    if (this.running) {
      this.logger.warn('Poller already running — skipping tick');
      return;
    }

    this.running = true;
    try {
      await this.runPoll();
    } catch (err: unknown) {
      const e = err as { message?: string };
      this.logger.error(`Poller run failed: ${e?.message ?? String(err)}`);
    } finally {
      this.running = false;
    }
  }

  private async runPoll() {
    const now = new Date();
    const cutoffMin = new Date(now.getTime() - POLL_AFTER_MS);
    const cutoffMax = new Date(now.getTime() - TIMEOUT_AFTER_MS);

    // Find all PROCESSING instructions on async rails that are old enough to poll
    const instructions = await this.prisma.paymentInstruction.findMany({
      where: {
        status: 'PROCESSING',
        rail: { in: ASYNC_RAILS },
        updatedAt: { lte: cutoffMin },
      },
      include: {
        executions: { orderBy: { attempt: 'desc' }, take: 1 },
      },
    });

    if (!instructions.length) return;

    this.logger.log(`Poller: found ${instructions.length} PROCESSING payment(s) to check`);

    for (const instruction of instructions) {
      const execution = instruction.executions[0];
      if (!execution?.pspReference) {
        this.logger.warn(`Poller: paymentId=${instruction.id} has no pspReference — skipping`);
        continue;
      }

      // Elapsed time alone does not prove the provider rejected the payment.
      if (instruction.updatedAt <= cutoffMax) {
        this.logger.warn(`Poller: paymentId=${instruction.id} unresolved after 24 h — reconciliation required`);
      }

      await reconcilePayment(this.prisma, this.pspRegistry, this.webhooks, instruction.id);
    }
  }

}
