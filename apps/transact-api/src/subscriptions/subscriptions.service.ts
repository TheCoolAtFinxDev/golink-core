import { Prisma } from '../../generated/prisma';
import {
  Injectable,
  Logger,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { PrismaService } from '../prisma/prisma.service';
import { PspRegistryService } from '../psp/psp-registry.service';
import { RedisPublisherService } from '../events/redis-publisher.service';
import { WebhooksService } from '../webhooks/webhooks.service';
import { resolveTransactionType } from '../psp/payment-provider.interface';
import type { ExecuteParams } from '../psp/payment-provider.interface';
import type { PspRail, PaymentStatus, SubscriptionInterval } from '../../generated/prisma';
import { extractBillIdFromMetadata } from '../payments/payment-bill-id.util';
import { eligibleMerchantWhere } from '../merchants/merchant-eligibility';
import { uncertainOutcome } from '../psp/uncertain-outcome';
import { scheduleAfterCycle } from './cycle-outcome';
import type { PaymentExecutionResult } from '../psp/payment-provider.interface';

export interface CreateSubscriptionDto {
  storedPaymentMethodId: string;
  amountMinor: number;
  currency: string;
  interval: 'DAILY' | 'WEEKLY' | 'MONTHLY';
  startAt?: string;
  maxAttempts?: number;
  description?: string;
  sourceReference?: string;
  metadata?: Record<string, unknown>;
  payer?: Record<string, unknown>;
}


@Injectable()
export class SubscriptionsService {
  private readonly logger = new Logger(SubscriptionsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly pspRegistry: PspRegistryService,
    private readonly publisher: RedisPublisherService,
    private readonly webhooks: WebhooksService,
  ) {}

  // ---------------------------------------------------------------------------
  // CRUD
  // ---------------------------------------------------------------------------

  async create(merchantId: string, dto: CreateSubscriptionDto) {
    const spm = await this.prisma.storedPaymentMethod.findFirst({
      where: { id: dto.storedPaymentMethodId, merchantId, isActive: true },
    });
    if (!spm) {
      throw new NotFoundException(`StoredPaymentMethod ${dto.storedPaymentMethodId} not found`);
    }

    const rail: PspRail = spm.kind === 'CARD' ? 'CARD' : (spm.walletRail ?? 'MPESA');

    const pspConfig = await this.prisma.merchantPspConfig.findUnique({
      where: { merchantId_rail: { merchantId, rail } },
    });
    if (!pspConfig || !pspConfig.isActive) {
      throw new UnprocessableEntityException(`No active PSP config for rail ${rail}`);
    }

    const payer: Record<string, unknown> = dto.payer ?? (
      spm.kind === 'MOBILE_WALLET'
        ? { phone: spm.mobileNumber ?? '' }
        : { name: 'Subscriber' }
    );

    const startAt = dto.startAt ? new Date(dto.startAt) : new Date();

    return this.prisma.subscription.create({
      data: {
        merchantId,
        storedPaymentMethodId: spm.id,
        rail,
        amount: dto.amountMinor / 100,
        currency: dto.currency,
        interval: dto.interval,
        status: 'ACTIVE',
        nextRunAt: startAt,
        attempt: 0,
        maxAttempts: dto.maxAttempts ?? 3,
        payer: payer as Prisma.InputJsonObject,
        description: dto.description ?? null,
        sourceReference: dto.sourceReference ?? null,
        metadata: dto.metadata as Prisma.InputJsonObject | undefined,
      },
    });
  }

  async findAll(merchantId: string) {
    return this.prisma.subscription.findMany({
      where: { merchantId },
      orderBy: { createdAt: 'desc' },
      include: { storedPaymentMethod: { select: { id: true, kind: true, mobileNumber: true, maskedPan: true, walletRail: true } } },
    });
  }

  async findOne(id: string, merchantId: string) {
    const sub = await this.prisma.subscription.findFirst({
      where: { id, merchantId },
      include: {
        storedPaymentMethod: { select: { id: true, kind: true, mobileNumber: true, maskedPan: true, walletRail: true } },
        paymentInstructions: { orderBy: { createdAt: 'desc' }, take: 5, select: { id: true, status: true, createdAt: true } },
      },
    });
    if (!sub) throw new NotFoundException(`Subscription ${id} not found`);
    return sub;
  }

  async pause(id: string, merchantId: string) {
    return this.updateStatus(id, merchantId, 'PAUSED', ['ACTIVE']);
  }

  async resume(id: string, merchantId: string) {
    return this.updateStatus(id, merchantId, 'ACTIVE', ['PAUSED']);
  }

  async cancel(id: string, merchantId: string) {
    return this.updateStatus(id, merchantId, 'CANCELLED', ['ACTIVE', 'PAUSED']);
  }

  private async updateStatus(
    id: string,
    merchantId: string,
    newStatus: 'ACTIVE' | 'PAUSED' | 'CANCELLED',
    allowedFrom: string[],
  ) {
    const sub = await this.prisma.subscription.findFirst({ where: { id, merchantId } });
    if (!sub) throw new NotFoundException(`Subscription ${id} not found`);
    if (!allowedFrom.includes(sub.status)) {
      throw new UnprocessableEntityException(
        `Cannot transition subscription from ${sub.status} to ${newStatus}`,
      );
    }
    return this.prisma.subscription.update({ where: { id }, data: { status: newStatus } });
  }

  // ---------------------------------------------------------------------------
  // Scheduler — runs every minute
  // ---------------------------------------------------------------------------

  @Cron(CronExpression.EVERY_MINUTE)
  async runDue(): Promise<void> {
    const due = await this.prisma.subscription.findMany({
      // Subscriptions of suspended / not-yet-approved merchants simply wait;
      // the overdue cycle fires once the merchant is eligible again.
      where: { status: 'ACTIVE', nextRunAt: { lte: new Date() }, merchant: eligibleMerchantWhere() },
      include: { storedPaymentMethod: true },
      take: 100,
      orderBy: { nextRunAt: 'asc' },
    });

    if (due.length) {
      this.logger.log(`Subscription scheduler: ${due.length} due`);
    }

    for (const sub of due) {
      // One subscription's failure must not stop the rest of the run.
      try {
        await this.executeSubscriptionCycle(sub);
      } catch (err) {
        this.logger.error(`Subscription ${sub.id} cycle failed: ${(err as Error).message}`);
      }
    }
  }

  // ---------------------------------------------------------------------------
  // Execute one subscription billing cycle
  // ---------------------------------------------------------------------------

  private async executeSubscriptionCycle(
    sub: Prisma.SubscriptionGetPayload<{ include: { storedPaymentMethod: true } }>,
  ): Promise<void> {
    if (!sub || !sub.storedPaymentMethod) return;

    const spm = sub.storedPaymentMethod;
    const idempotencyKey = `scheduled:${sub.id}:${sub.nextRunAt.toISOString()}`;

    // Already fired (by an earlier run that stopped before advancing, or by a
    // concurrent run): never charge again — move the schedule on from what the
    // existing instruction says instead.
    const alreadyFired = await this.prisma.paymentInstruction.findUnique({ where: { idempotencyKey } });
    if (alreadyFired) return this.reconcileFiredCycle(sub, alreadyFired);

    const pspConfig = await this.prisma.merchantPspConfig.findUnique({
      where: { merchantId_rail: { merchantId: sub.merchantId, rail: sub.rail } },
    });
    if (!pspConfig || !pspConfig.isActive) {
      this.logger.error(`Subscription ${sub.id}: no active PSP config for rail ${sub.rail}`);
      return;
    }

    const apiClient = await this.prisma.apiClient.findFirst({
      where: { merchantId: sub.merchantId, isActive: true },
    });

    const amountMinor = Math.round(Number(sub.amount) * 100);
    const payer = (sub.payer as Record<string, unknown>) ?? {};
    const payee = { name: 'Subscription' };

    // The instruction and its first attempt commit together; the unique
    // idempotency key makes a concurrent run lose here instead of charging.
    let instruction;
    let execution;
    try {
      [instruction, execution] = await this.prisma.$transaction(async (tx) => {
        const created = await tx.paymentInstruction.create({
          data: {
            merchantId: sub.merchantId,
            apiClientId: apiClient?.id ?? '',
            direction: 'DEBIT',
            rail: sub.rail,
            sourceSystem: 'OTHER',
            sourceReference: sub.sourceReference ?? null,
            idempotencyKey,
            payer: payer as Prisma.InputJsonObject,
            payee,
            amount: sub.amount,
            currency: sub.currency,
            description: sub.description ?? `Subscription charge`,
            metadata: { subscriptionId: sub.id, ...(sub.metadata as object ?? {}) },
            subscriptionId: sub.id,
            storedPaymentMethodId: spm.id,
            status: 'PENDING',
          },
        });
        const firstAttempt = await tx.paymentExecution.create({
          data: {
            paymentInstructionId: created.id,
            attempt: 1,
            pspRail: sub.rail,
            pspMerchantConfigId: pspConfig.id,
            requestPayload: {},
            status: 'PENDING',
          },
        });
        return [created, firstAttempt] as const;
      });
    } catch (err) {
      if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') {
        const fired = await this.prisma.paymentInstruction.findUnique({ where: { idempotencyKey } });
        if (fired) return this.reconcileFiredCycle(sub, fired);
      }
      throw err;
    }

    // Build PSP execution params
    const storedToken: ExecuteParams['storedToken'] = spm.kind === 'CARD'
      ? { transactionIndex: spm.transactionIndex ?? undefined, maskedPan: spm.maskedPan ?? undefined, expiryMMYY: spm.expiryMMYY ?? undefined }
      : { mobileNumber: spm.mobileNumber ?? undefined };

    const execParams: Omit<ExecuteParams, 'transactionType'> = {
      paymentId: instruction.id,
      merchantId: sub.merchantId,
      direction: 'DEBIT',
      amountMinor,
      currency: sub.currency,
      payer,
      payee,
      merchantReference: instruction.id,
      pspConfig: pspConfig.config as Record<string, unknown>,
      storedToken,
    };

    const provider = this.pspRegistry.get(sub.rail as PspRail);
    const result = await this.executeConservatively(() =>
      provider.execute({ ...execParams, transactionType: resolveTransactionType(execParams, sub.rail) }),
    );

    this.logger.log(`Subscription ${sub.id} cycle paymentId=${instruction.id} pspStatus=${result.status}`);

    // Update execution record
    await this.prisma.paymentExecution.update({
      where: { id: execution.id },
      data: {
        pspReference: result.pspReference,
        responsePayload: result.rawResponse as object ?? {},
        // Never store pspConfig: it holds the merchant's provider credentials.
        requestPayload: (({ pspConfig: _secrets, ...stored }) => stored)(execParams) as unknown as object,
        status: result.status === 'SUCCESS' ? 'SUCCESS' : result.status === 'PENDING' ? 'PENDING' : 'FAILED',
        completedAt: result.status !== 'PENDING' ? new Date() : null,
      },
    });

    const newStatus: PaymentStatus =
      result.status === 'SUCCESS' ? 'SUCCEEDED'
      : result.status === 'PENDING' ? 'PROCESSING'
      : 'FAILED';

    await this.prisma.paymentInstruction.update({
      where: { id: instruction.id },
      data: { status: newStatus },
    });

    await this.applySchedule(sub, newStatus, instruction.createdAt);
    if (newStatus === 'SUCCEEDED') await this.safeWebhook(instruction.id, 'payment.succeeded');
    else if (newStatus === 'FAILED') await this.safeWebhook(instruction.id, 'payment.failed');

    await this.publisher.recordPaymentOutcome({
      paymentId: instruction.id,
      billId: sub.billId ?? extractBillIdFromMetadata(instruction.metadata),
      merchantId: sub.merchantId,
      previousStatus: 'PENDING',
      newStatus,
      rail: sub.rail,
      pspReference: result.pspReference,
      failureReason: result.failureReason,
    });
  }

  private async reconcileFiredCycle(
    sub: Prisma.SubscriptionGetPayload<{ include: { storedPaymentMethod: true } }>,
    instruction: { id: string; status: PaymentStatus; createdAt: Date },
  ): Promise<void> {
    const moved = await this.applySchedule(sub, instruction.status, instruction.createdAt);
    if (moved) {
      this.logger.warn(
        `Subscription ${sub.id}: cycle ${sub.nextRunAt.toISOString()} had already fired (payment ${instruction.id}, ${instruction.status}); schedule advanced`,
      );
    }
  }

  // Conditional on nextRunAt still being this cycle's, so two runs can never
  // advance the same cycle twice. Returns whether this call moved it.
  private async applySchedule(
    sub: { id: string; nextRunAt: Date; interval: SubscriptionInterval; attempt: number; maxAttempts: number },
    status: PaymentStatus,
    instructionCreatedAt: Date,
  ): Promise<boolean> {
    const update = scheduleAfterCycle(sub, status, instructionCreatedAt);
    if (!update) return false;
    const { count } = await this.prisma.subscription.updateMany({
      where: { id: sub.id, nextRunAt: sub.nextRunAt },
      data: update,
    });
    return count > 0;
  }

  private async executeConservatively(work: () => Promise<PaymentExecutionResult>): Promise<PaymentExecutionResult> {
    try {
      return await work();
    } catch {
      this.logger.error('Subscription provider request interrupted; payment requires reconciliation');
      return uncertainOutcome();
    }
  }

  private async safeWebhook(id: string, event: 'payment.succeeded' | 'payment.failed') {
    try {
      await this.webhooks.dispatch(id, event);
    } catch {
      this.logger.error('Subscription payment committed but webhook dispatch failed; delivery requires recovery');
    }
  }
}
