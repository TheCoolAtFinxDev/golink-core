import { Injectable, Logger } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { PrismaService } from '../prisma/prisma.service';
import { PspRegistryService } from '../psp/psp-registry.service';
import { RedisPublisherService } from '../events/redis-publisher.service';
import { WebhooksService } from '../webhooks/webhooks.service';
import type { PaymentStatus, PspRail } from '../../generated/prisma';

// Rails that use async PSP flows and may have payments stuck in PROCESSING
const ASYNC_RAILS: PspRail[] = ['MPESA', 'ECOCASH', 'CPAY'];

const POLL_AFTER_MS = 10 * 60 * 1000;   // start polling after 10 min (callback should arrive before this)
const TIMEOUT_AFTER_MS = 24 * 60 * 60 * 1000; // give up after 24 h

@Injectable()
export class PaymentPollerService {
  private readonly logger = new Logger(PaymentPollerService.name);
  private running = false;

  constructor(
    private readonly prisma: PrismaService,
    private readonly pspRegistry: PspRegistryService,
    private readonly publisher: RedisPublisherService,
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

      // Hard timeout — give up after 24 h
      if (instruction.updatedAt <= cutoffMax) {
        this.logger.warn(`Poller: paymentId=${instruction.id} exceeded 24 h timeout — marking FAILED`);
        await this.finalise(instruction.id, instruction.merchantId, execution.id, instruction.rail, 'FAILED', execution.pspReference, 'PSP callback not received within 24 hours');
        continue;
      }

      const pspConfig = await this.prisma.merchantPspConfig.findUnique({
        where: { merchantId_rail: { merchantId: instruction.merchantId, rail: instruction.rail } },
      });

      if (!pspConfig || !pspConfig.isActive) {
        this.logger.warn(`Poller: no active PSP config for paymentId=${instruction.id} rail=${instruction.rail}`);
        continue;
      }

      try {
        const provider = this.pspRegistry.get(instruction.rail);
        const statusResult = await provider.getStatus({
          paymentId: instruction.id,
          merchantId: instruction.merchantId,
          pspReference: execution.pspReference,
          pspConfig: pspConfig.config as Record<string, unknown>,
        });

        this.logger.log(`Poller: paymentId=${instruction.id} pspStatus=${statusResult.status} pspRef=${statusResult.pspReference ?? execution.pspReference}`);

        if (statusResult.status === 'PENDING') {
          // Still waiting — leave as PROCESSING, will retry next tick
          continue;
        }

        const resolvedRef = statusResult.pspReference ?? execution.pspReference;
        const newStatus: PaymentStatus = statusResult.status === 'SUCCESS' ? 'SUCCEEDED' : 'FAILED';

        await this.finalise(
          instruction.id,
          instruction.merchantId,
          execution.id,
          instruction.rail,
          newStatus,
          resolvedRef,
          statusResult.failureReason,
          statusResult.rawResponse,
        );
      } catch (err: unknown) {
        const e = err as { message?: string };
        this.logger.error(`Poller: getStatus failed for paymentId=${instruction.id}: ${e?.message ?? String(err)}`);
      }
    }
  }

  private async finalise(
    paymentId: string,
    merchantId: string,
    executionId: string,
    rail: PspRail,
    newStatus: PaymentStatus,
    pspReference: string,
    failureReason: string | null | undefined,
    rawResponse?: unknown,
  ) {
    await this.prisma.paymentExecution.update({
      where: { id: executionId },
      data: {
        status: newStatus === 'SUCCEEDED' ? 'SUCCESS' : 'FAILED',
        pspReference,
        ...(rawResponse !== undefined ? { responsePayload: rawResponse as object } : {}),
        completedAt: new Date(),
      },
    });

    await this.prisma.paymentInstruction.update({
      where: { id: paymentId },
      data: { status: newStatus },
    });

    if (newStatus === 'SUCCEEDED') {
      await this.settleSplits(paymentId);
    }

    await this.publisher.publishPaymentStatusChanged({
      paymentId,
      billId: null,
      merchantId,
      previousStatus: 'PROCESSING',
      newStatus,
      rail,
      pspReference,
      failureReason: failureReason ?? null,
    });

    await this.webhooks.dispatch(
      paymentId,
      newStatus === 'SUCCEEDED' ? 'payment.succeeded' : 'payment.failed',
    );

    this.logger.log(`Poller: finalised paymentId=${paymentId} status=${newStatus} pspRef=${pspReference}`);
  }

  // Duplicated from PaymentsService to avoid circular dependency
  private async settleSplits(paymentInstructionId: string) {
    const instruction = await this.prisma.paymentInstruction.findUnique({
      where: { id: paymentInstructionId },
      include: { splits: { where: { status: 'PENDING' } } },
    });
    if (!instruction?.splits.length) return;

    for (const split of instruction.splits) {
      const splitMerchant = await this.prisma.merchant.findUnique({
        where: { id: split.merchantId },
        select: { name: true },
      });

      const creditInstruction = await this.prisma.paymentInstruction.create({
        data: {
          merchantId: split.merchantId,
          apiClientId: instruction.apiClientId,
          direction: 'CREDIT',
          rail: instruction.rail,
          sourceSystem: 'OTHER',
          sourceReference: `split:${split.id}`,
          idempotencyKey: `split:${split.id}:credit`,
          payer: instruction.payer,
          payee: { name: splitMerchant?.name ?? 'Merchant' },
          amount: split.amountMinor / 100,
          currency: instruction.currency,
          description: split.description ?? instruction.description,
          metadata: { splitId: split.id, sourcePaymentId: paymentInstructionId },
          status: 'PENDING',
        },
      });

      await this.prisma.paymentSplit.update({
        where: { id: split.id },
        data: { status: 'SETTLED', creditInstructionId: creditInstruction.id },
      });

      this.logger.log(`Poller: split settled splitId=${split.id} creditId=${creditInstruction.id}`);
    }
  }
}
