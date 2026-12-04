import {
  BadRequestException,
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { randomBytes } from 'node:crypto';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';
import { MerchantScope, merchantWhere, redactSecrets } from '../auth/merchant-scope';
import { PspRegistryService } from '../psp/psp-registry.service';
import { RedisPublisherService } from '../events/redis-publisher.service';
import { WebhooksService } from '../webhooks/webhooks.service';
import type { ApiClientContext } from '../auth/api-key.guard';
import type { CreatePaymentDto } from './dto/create-payment.dto';
import { resolveTransactionType } from '../psp/payment-provider.interface';
import type { ExecuteParams } from '../psp/payment-provider.interface';
import { Prisma } from '../../generated/prisma';
import { assertSamePayment, applyPaymentResult, settlePaymentSplits } from './payment-consistency';
import { reconcilePayment } from './reconcile-payment';
import { uncertainOutcome } from '../psp/uncertain-outcome';
import type { PaymentExecutionResult } from '../psp/payment-provider.interface';
import type { PaymentStatus } from '../../generated/prisma';
import { extractBillIdFromMetadata } from './payment-bill-id.util';
import { assertMerchantCanTransact, eligibleMerchantWhere } from '../merchants/merchant-eligibility';

/** A callback can trigger at most one provider status lookup per payment attempt in this window. */
const CALLBACK_LOOKUP_INTERVAL_MS = 10_000;

/**
 * What API callers see of a provider attempt. The stored request payload stays server-side:
 * older rows (and subscription cycles until Dec 2026) saved the merchant's PSP config in it,
 * credentials included. Provider responses are returned with secret-looking fields masked.
 */
function presentExecution<T extends { requestPayload?: unknown; responsePayload?: unknown }>(execution: T) {
  const { requestPayload: _omit, ...rest } = execution;
  return { ...rest, responsePayload: redactSecrets(rest.responsePayload) };
}

function presentPayment<T extends { executions: { requestPayload?: unknown; responsePayload?: unknown }[] }>(payment: T) {
  return { ...payment, executions: payment.executions.map(presentExecution) };
}

@Injectable()
export class PaymentsService {
  private readonly logger = new Logger(PaymentsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly pspRegistry: PspRegistryService,
    private readonly publisher: RedisPublisherService,
    private readonly webhooks: WebhooksService,
  ) {}

  private getBillId(metadata: unknown): string | null {
    return extractBillIdFromMetadata(metadata);
  }

  private async ensureCollectApiClient(merchantId: string): Promise<{ id: string }> {
    const existing = await this.prisma.apiClient.findFirst({
      where: { merchantId, isActive: true, sourceSystem: 'GOLINK_COLLECT' },
      select: { id: true },
      orderBy: { createdAt: 'asc' },
    });
    if (existing) return existing;

    const rawKey = `collect-internal-${merchantId}-${randomBytes(12).toString('hex')}`;
    const keyPrefix = randomBytes(8).toString('hex').slice(0, 8);
    const keyHash = await bcrypt.hash(rawKey, 10);

    return this.prisma.apiClient.create({
      data: {
        merchantId,
        name: 'collect-internal',
        sourceSystem: 'GOLINK_COLLECT',
        keyHash,
        keyPrefix,
      },
      select: { id: true },
    });
  }

  async submit(dto: CreatePaymentDto, clientCtx: ApiClientContext) {
    const { merchantId, apiClientId, sourceSystem } = clientCtx;

    if (!dto.idempotencyKey?.trim() || !Number.isSafeInteger(dto.amountMinor) || dto.amountMinor < 1) {
      throw new BadRequestException('A non-empty idempotency key and positive integer amountMinor are required');
    }
    // 1. Idempotency check
    const fullKey = `${merchantId}:${dto.idempotencyKey}`;
    const existing = await this.prisma.paymentInstruction.findUnique({
      where: { idempotencyKey: fullKey },
      include: { splits: true },
    });
    if (existing) { assertSamePayment(existing, dto, sourceSystem); return existing; }

    // 2. Resolve PSP config + merchant identity
    const [pspConfig, merchant] = await Promise.all([
      this.prisma.merchantPspConfig.findUnique({
        where: { merchantId_rail: { merchantId, rail: dto.rail } },
      }),
      this.prisma.merchant.findUnique({
        where: { id: merchantId },
        select: { id: true, name: true, status: true, kybStatus: true },
      }),
    ]);
    assertMerchantCanTransact(merchant);
    if (!pspConfig || !pspConfig.isActive) {
      throw new UnprocessableEntityException(`No active PSP config for rail ${dto.rail}`);
    }

    // For DEBIT (collections), the payee is always this merchant — override whatever the app sent.
    // For CREDIT (disbursements), the payee is a third party the app specifies (phone / shortcode / account).
    const resolvedPayee: Record<string, unknown> = dto.direction === 'DEBIT'
      ? { id: merchantId, name: merchant?.name ?? merchantId }
      : (dto.payee ?? {});

    // 2b. Validate splits
    if (dto.splits?.length) {
      const sum = dto.splits.reduce((acc, s) => acc + s.amountMinor, 0);
      if (sum !== dto.amountMinor) {
        throw new UnprocessableEntityException(
          `Split amounts total ${sum} but payment amountMinor is ${dto.amountMinor} — they must be equal`,
        );
      }
      const splitMerchants = await this.prisma.merchant.findMany({
        where: { id: { in: dto.splits.map(s => s.merchantId) }, ...eligibleMerchantWhere() },
        select: { id: true },
      });
      const foundIds = new Set(splitMerchants.map(m => m.id));
      const missing = dto.splits.find(s => !foundIds.has(s.merchantId));
      if (missing) {
        throw new UnprocessableEntityException(
          `Split merchant ${missing.merchantId} not found, suspended, or not KYB-approved`,
        );
      }
    }

    // 3. Resolve stored token if provided
    let storedToken: ExecuteParams['storedToken'];
    if (dto.storedPaymentMethodId) {
      const spm = await this.prisma.storedPaymentMethod.findFirst({
        where: { id: dto.storedPaymentMethodId, merchantId, isActive: true },
      });
      if (!spm) throw new NotFoundException(`StoredPaymentMethod ${dto.storedPaymentMethodId} not found`);
      storedToken = {
        transactionIndex: spm.transactionIndex ?? undefined,
        maskedPan: spm.maskedPan ?? undefined,
        expiryMMYY: spm.expiryMMYY ?? undefined,
        mobileNumber: spm.mobileNumber ?? undefined,
        accountNumber: spm.accountNumber ?? undefined,
        bankCode: spm.bankCode ?? undefined,
        mandateId: spm.mandateId ?? undefined,
        msisdnToken: spm.msisdnToken ?? undefined,
        mandateReference: spm.mandateReference ?? undefined,
      };
    }

    // The unique key, source instruction, splits and first attempt commit together.
    // Only the caller that creates this record is allowed to contact the PSP.
    const instruction = await (async () => {
      try {
        return await this.prisma.paymentInstruction.create({
          data: {
            merchantId, apiClientId, direction: dto.direction, rail: dto.rail,
            sourceSystem: sourceSystem as Prisma.PaymentInstructionUncheckedCreateInput['sourceSystem'],
            sourceReference: dto.sourceReference, idempotencyKey: fullKey,
            payer: dto.payer as Prisma.InputJsonValue, payee: resolvedPayee as Prisma.InputJsonValue,
            amount: dto.amountMinor / 100, currency: dto.currency, description: dto.description,
            metadata: dto.metadata as Prisma.InputJsonValue | undefined,
            storedPaymentMethodId: dto.storedPaymentMethodId, subscriptionId: dto.subscriptionId,
            status: 'PROCESSING',
            splits: { create: (dto.splits ?? []).map(split => ({ ...split })) },
            executions: { create: { attempt: 1, pspRail: dto.rail, pspMerchantConfigId: pspConfig.id, requestPayload: {}, status: 'PENDING' } },
          }, include: { splits: true, executions: true },
        });
      } catch (error) {
        if (!(error instanceof Prisma.PrismaClientKnownRequestError) || error.code !== 'P2002') throw error;
        const winner = await this.prisma.paymentInstruction.findUnique({ where: { idempotencyKey: fullKey }, include: { splits: true } });
        if (!winner) throw error;
        assertSamePayment(winner, dto, sourceSystem);
        return null;
      }
    })();
    if (!instruction) return this.prisma.paymentInstruction.findUniqueOrThrow({ where: { idempotencyKey: fullKey }, include: { splits: true } });
    const execution = instruction.executions[0];
    await this.safeWebhook(instruction.id, 'payment.created');

    // 7. Execute against PSP
    const provider = this.pspRegistry.get(dto.rail);
    // Use the merchant's own sourceReference (bill/invoice ID) as the PSP-facing transaction
    // reference when available — it appears on the customer's statement (e.g. M-PESA receipt).
    // Falls back to internal paymentId so PSPs always have a non-null reference.
    const merchantReference = instruction.sourceReference ?? instruction.id;

    // Resolve transaction type and check capability matrix before hitting any PSP
    const partialParams = {
      paymentId: instruction.id,
      merchantId,
      direction: dto.direction,
      amountMinor: dto.amountMinor,
      currency: dto.currency,
      payer: dto.payer as Prisma.InputJsonObject,
      payee: resolvedPayee,
      merchantReference,
      pspConfig: pspConfig.config as Record<string, unknown>,
      storedToken,
      cardData: dto.cardData,
      scheduledDate: dto.scheduledDate?.replace(/-/g, ''),
    };
    const transactionType = resolveTransactionType(partialParams, dto.rail);

    if (!provider.capabilities.has(transactionType)) {
      await this.finalizeExecution(instruction.id, execution.id, merchantId, dto.rail, { status: 'FAILED', pspReference: null, failureReason: 'Unsupported transaction type', rawResponse: null }, 'PROCESSING');
      throw new UnprocessableEntityException(
        `Rail ${dto.rail} does not support transaction type ${transactionType}`,
      );
    }

    // Pre-checks: use PSP optional endpoints to improve certainty before committing funds
    if (dto.rail === 'MPESA') {
      // Direct Debit: verify mandate is still active on Vodacom before charging
      if (transactionType === 'DIRECT_DEBIT' && storedToken?.mandateId && provider.queryDirectDebit) {
        const mandateCheck = await provider.queryDirectDebit({
          merchantId,
          mandateId: storedToken.mandateId,
          msisdnToken: storedToken.msisdnToken!,
          mandateReference: storedToken.mandateReference!,
          currency: dto.currency,
          pspConfig: pspConfig.config as Record<string, unknown>,
        });
        // Only block if the query definitively returned a mandate status that isn't active.
        // If the query itself failed (found: false without a clear mandate status), allow the
        // payment to proceed — a PSP-side query failure is not confirmation the mandate is invalid.
        const mandateStatus = mandateCheck.mandateStatus?.toLowerCase();
        if (mandateCheck.found && mandateStatus && mandateStatus !== 'active') {
          await this.finalizeExecution(instruction.id, execution.id, merchantId, dto.rail, { status: 'FAILED', pspReference: null, failureReason: 'Mandate is not active', rawResponse: null }, 'PROCESSING');
          throw new UnprocessableEntityException(
            `Direct debit mandate is not active: ${mandateCheck.mandateStatus}`,
          );
        }
      }

      // B2C: look up beneficiary name and log it — non-blocking, helps with dispute resolution
      if (transactionType === 'B2C' && provider.queryBeneficiary) {
        const phone = (resolvedPayee['phone'] ?? resolvedPayee['mobileNumber']) as string | undefined;
        if (phone) {
          const beneficiary = await provider.queryBeneficiary({
            merchantId,
            customerPhone: phone,
            pspConfig: pspConfig.config as Record<string, unknown>,
          }).catch(() => null);
          if (beneficiary?.found) {
            this.logger.log(
              `B2C pre-check paymentId=${instruction.id} payee=${beneficiary.firstName ?? ''} ${beneficiary.lastName ?? ''}`.trim(),
            );
          } else {
            this.logger.warn(`B2C pre-check: could not verify payee phone=${phone} paymentId=${instruction.id}`);
          }
        }
      }
    }

    const execParams: ExecuteParams = {
      ...partialParams,
      transactionType,
    };

    const result = await this.executeConservatively(() => provider.execute(execParams));
    this.logger.log(`PSP result paymentId=${instruction.id} status=${result.status} pspRef=${result.pspReference}`);

    await this.prisma.paymentExecution.update({
      where: { id: execution.id },
      data: { requestPayload: { paymentId: instruction.id, amountMinor: dto.amountMinor, currency: dto.currency } },
    });

    const responseBody = await this.finalizeExecution(
      instruction.id, execution.id, merchantId, dto.rail, result, 'PENDING',
    );

    // 12. Store TransactionIndex for card CIT if present
    if (dto.rail === 'CARD' && result.pspReference && dto.cardData && !dto.storedPaymentMethodId) {
      const raw = result.rawResponse as Record<string, unknown> | null;
      const transactionIndex = result.pspReference;
      const maskedPan = (raw?.['Transaction'] as Record<string, unknown>)?.['MaskedPAN'] as string | undefined;
      const expiryMMYY = (raw?.['Transaction'] as Record<string, unknown>)?.['ExpiryDate'] as string | undefined;

      if (transactionIndex) {
        await this.prisma.storedPaymentMethod.upsert({
          where: { transactionIndex },
          create: {
            merchantId,
            kind: 'CARD',
            transactionIndex,
            maskedPan: maskedPan ?? null,
            expiryMMYY: expiryMMYY ?? null,
            scheme: null,
          },
          update: {},
        });
      }
    }

    return responseBody;
  }

  // Shared by submit() and confirmOtp() — updates execution + instruction status,
  // settles splits on success, and fires the merchant-facing event/webhook.
  private async finalizeExecution(
    instructionId: string,
    executionId: string,
    _merchantId: string,
    _rail: CreatePaymentDto['rail'],
    result: { status: 'SUCCESS' | 'FAILED' | 'PENDING'; pspReference: string | null; failureReason: string | null; rawResponse: unknown; cpsTransactionId?: string },
    _previousStatus: PaymentStatus,
  ) {
    const outcome = await applyPaymentResult(this.prisma, instructionId, executionId, result);
    const instruction = outcome.instruction;
    if (outcome.changed && ['SUCCEEDED', 'FAILED'].includes(instruction.status)) {
      await this.safeWebhook(instructionId, instruction.status === 'SUCCEEDED' ? 'payment.succeeded' : 'payment.failed');
    }
    return instruction.status === 'FAILED' ? { ...instruction, failureReason: instruction.eventFailureReason ?? 'Payment failed' } : instruction;
  }

  private async executeConservatively(work: () => Promise<PaymentExecutionResult>): Promise<PaymentExecutionResult> {
    try { return await work(); }
    catch { this.logger.error('Provider request interrupted; payment requires reconciliation'); return uncertainOutcome(); }
  }

  private async safeWebhook(id: string, event: 'payment.created' | 'payment.succeeded' | 'payment.failed') {
    try { await this.webhooks.dispatch(id, event); }
    catch { this.logger.error('Payment committed but webhook dispatch failed; delivery requires recovery'); }
  }

  // Second step of a C-Pay OTP-confirmed collection — call after the customer reads back the OTP.
  async confirmOtp(id: string, otp: string, merchantId: string) {
    const instruction = await this.prisma.paymentInstruction.findFirst({
      where: { id, merchantId },
      include: { executions: { orderBy: { attempt: 'desc' }, take: 1 } },
    });
    if (!instruction) throw new NotFoundException(`Payment ${id} not found`);
    if (instruction.status !== 'PROCESSING') {
      throw new UnprocessableEntityException(`Payment ${id} is not awaiting OTP confirmation (status: ${instruction.status})`);
    }

    const execution = instruction.executions[0];
    if (!execution?.pspReference) {
      throw new UnprocessableEntityException(`Payment ${id} has no pending PSP reference to confirm`);
    }

    const pspConfig = await this.prisma.merchantPspConfig.findUnique({
      where: { merchantId_rail: { merchantId, rail: instruction.rail } },
    });
    if (!pspConfig || !pspConfig.isActive) {
      throw new UnprocessableEntityException(`No active PSP config for rail ${instruction.rail}`);
    }

    const provider = this.pspRegistry.get(instruction.rail);
    if (!provider.confirmOtp) {
      throw new UnprocessableEntityException(`Rail ${instruction.rail} does not support OTP confirmation`);
    }

    const claimed = await this.prisma.$transaction(async tx => {
      await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtextextended(${`payment-result:${id}`}, 0))`;
      const current = await tx.paymentInstruction.findUnique({ where: { id }, include: { executions: { orderBy: { attempt: 'desc' }, take: 1 } } });
      if (current?.status !== 'PROCESSING' || current.executions[0]?.id !== execution.id) return 0;
      return tx.$executeRaw`UPDATE "PaymentExecution"
        SET "requestPayload" = "requestPayload" || '{"otpConfirmationStarted":true}'::jsonb
        WHERE id = ${execution.id} AND ("requestPayload"->>'otpConfirmationStarted') IS DISTINCT FROM 'true'`;
    });
    if (!claimed) throw new ConflictException('OTP confirmation already submitted; reconcile its outcome before another attempt');
    const result = await this.executeConservatively(() => provider.confirmOtp!({
      paymentId: id,
      merchantId,
      pspReference: execution.pspReference!,
      amountMinor: Math.round(Number(instruction.amount) * 100),
      currency: instruction.currency,
      payer: instruction.payer as Record<string, unknown>,
      otp,
      pspConfig: pspConfig.config as Record<string, unknown>,
    }));

    return this.finalizeExecution(instruction.id, execution.id, merchantId, instruction.rail as CreatePaymentDto['rail'], result, 'PROCESSING');
  }

  async findAll(
    merchantId: string,
    opts: {
      status?: string;
      from?: string;
      to?: string;
      rail?: string;
      limit?: number;
      offset?: number;
    } = {},
  ) {
    const { status, from, to, rail, limit = 50, offset = 0 } = opts;
    const payments = await this.prisma.paymentInstruction.findMany({
      where: {
        merchantId,
        ...(status ? { status: status as never } : {}),
        ...(rail ? { rail: rail as never } : {}),
        ...(from || to
          ? {
              createdAt: {
                ...(from ? { gte: new Date(from) } : {}),
                ...(to ? { lte: new Date(to) } : {}),
              },
            }
          : {}),
      },
      orderBy: { createdAt: 'desc' },
      take: Math.min(limit, 200),
      skip: offset,
      include: {
        executions: { orderBy: { attempt: 'desc' }, take: 1 },
        splits: true,
      },
    });
    return payments.map(presentPayment);
  }

  async findOne(id: string, merchantId: string) {
    const instruction = await this.prisma.paymentInstruction.findFirst({
      where: { id, merchantId },
      include: {
        executions: { orderBy: { attempt: 'desc' }, take: 1 },
        splits: true,
      },
    });
    if (!instruction) throw new NotFoundException(`Payment ${id} not found`);
    return presentPayment(instruction);
  }

  async findOneAdmin(id: string) {
    const instruction = await this.prisma.paymentInstruction.findUnique({
      where: { id },
      include: {
        executions: { orderBy: { attempt: 'asc' } },
        splits: true,
      },
    });
    if (!instruction) throw new NotFoundException(`Payment ${id} not found`);
    return instruction;
  }

  /** Name for display on the admin payment detail. */
  merchantSummary(merchantId: string) {
    return this.prisma.merchant.findUnique({ where: { id: merchantId }, select: { id: true, name: true, slug: true } });
  }

  async findAllAdmin(opts: {
    merchantId?: MerchantScope;
    status?: string;
    from?: string;
    to?: string;
    rail?: string;
    limit?: number;
    offset?: number;
  } = {}) {
    const { merchantId, status, from, to, rail, limit = 100, offset = 0 } = opts;
    const payments = await this.prisma.paymentInstruction.findMany({
      where: {
        ...merchantWhere(merchantId),
        ...(status ? { status: status as never } : {}),
        ...(rail ? { rail: rail as never } : {}),
        ...(from || to
          ? { createdAt: { ...(from ? { gte: new Date(from) } : {}), ...(to ? { lte: new Date(to) } : {}) } }
          : {}),
      },
      orderBy: { createdAt: 'desc' },
      take: Math.min(limit, 500),
      skip: offset,
      include: { executions: { orderBy: { attempt: 'desc' }, take: 1 } },
    });
    return payments.map(presentPayment);
  }

  async cancel(id: string) {
    const instruction = await this.prisma.paymentInstruction.findUnique({ where: { id }, include: { executions: true } });
    if (!instruction) throw new NotFoundException(`Payment ${id} not found`);
    if (instruction.status !== 'PENDING' || instruction.executions.length) {
      throw new UnprocessableEntityException(`Payment ${id} is not cancellable (status: ${instruction.status})`);
    }
    return this.prisma.paymentInstruction.update({ where: { id }, data: { status: 'CANCELLED' } });
  }

  async retry(id: string) {
    const instruction = await this.prisma.paymentInstruction.findUnique({ where: { id }, include: { executions: true } });
    if (!instruction) throw new NotFoundException(`Payment ${id} not found`);
    // Historical FAILED/PENDING records may represent accepted provider requests.
    // There is no provider-confirmed safe-retry proof in the current data model.
    throw new ConflictException('Automatic re-execution is disabled. Reconcile the existing payment with the provider before creating a new request');
  }

  async adminCreate(dto: {
    merchantId: string;
    direction: 'DEBIT' | 'CREDIT';
    rail: 'CARD' | 'MPESA' | 'ECOCASH' | 'EFT' | 'CPAY' | 'PAYSLIP';
    amountMinor: number;
    currency: string;
    payer: Record<string, unknown>;
    payee: Record<string, unknown>;
    description?: string;
    sourceReference?: string;
    paymentLinkId?: string;
    idempotencyKey?: string;
  }) {
    const idempotencyKey = dto.idempotencyKey
      ? `admin:${dto.merchantId}:${dto.idempotencyKey}`
      : `admin:${dto.merchantId}:${Date.now()}:${Math.random().toString(36).slice(2)}`;
    const replay = () =>
      this.prisma.paymentInstruction.findUnique({
        where: { idempotencyKey },
        include: { executions: { orderBy: { attempt: 'desc' }, take: 1 } },
      });
    if (dto.idempotencyKey) {
      const existing = await replay();
      if (existing) return existing; // same form submitted again — never execute twice
    }

    assertMerchantCanTransact(
      await this.prisma.merchant.findUnique({
        where: { id: dto.merchantId },
        select: { id: true, status: true, kybStatus: true },
      }),
    );
    const pspConfig = await this.prisma.merchantPspConfig.findUnique({
      where: { merchantId_rail: { merchantId: dto.merchantId, rail: dto.rail as any } },
    });
    if (!pspConfig || !pspConfig.isActive) {
      throw new UnprocessableEntityException(`No active PSP config for rail ${dto.rail} on merchant ${dto.merchantId}`);
    }

    let instruction;
    try {
      instruction = await this.prisma.paymentInstruction.create({
      data: {
        merchantId: dto.merchantId,
        apiClientId: (await this.prisma.apiClient.findFirst({ where: { merchantId: dto.merchantId } }))?.id ?? '',
        direction: dto.direction as any,
        rail: dto.rail as any,
        sourceSystem: 'OTHER',
        sourceReference: dto.sourceReference,
        idempotencyKey,
        payer: dto.payer as Prisma.InputJsonObject,
        payee: dto.payee as Prisma.InputJsonObject,
        amount: dto.amountMinor / 100,
        currency: dto.currency,
        description: dto.description,
        metadata: dto.paymentLinkId ? { paymentLinkId: dto.paymentLinkId } : undefined,
        status: 'PENDING',
      },
    });
    } catch (err) {
      // A concurrent submit of the same form won the race on the unique key — return its payment.
      if (dto.idempotencyKey && (err as { code?: string }).code === 'P2002') {
        const existing = await replay();
        if (existing) return existing;
      }
      throw err;
    }

    const execution = await this.prisma.paymentExecution.create({
      data: {
        paymentInstructionId: instruction.id,
        attempt: 1,
        pspRail: dto.rail as any,
        pspMerchantConfigId: pspConfig.id,
        requestPayload: {},
        status: 'PENDING',
      },
    });

    const provider = this.pspRegistry.get(dto.rail as any);
    const adminPartial = {
      paymentId: instruction.id,
      merchantId: dto.merchantId,
      direction: dto.direction,
      amountMinor: dto.amountMinor,
      currency: dto.currency,
      payer: dto.payer as Prisma.InputJsonObject,
      payee: dto.payee as Prisma.InputJsonObject,
      merchantReference: instruction.id,
      pspConfig: pspConfig.config as Record<string, unknown>,
    };
    const execParams: ExecuteParams = {
      ...adminPartial,
      transactionType: resolveTransactionType(adminPartial, dto.rail as any),
    };

    const result = await this.executeConservatively(() => provider.execute(execParams));

    await this.prisma.paymentExecution.update({
      where: { id: execution.id },
      data: {
        pspReference: result.pspReference,
        responsePayload: result.rawResponse as object ?? {},
        requestPayload: { paymentId: instruction.id, amountMinor: dto.amountMinor, currency: dto.currency },
        status: result.status === 'SUCCESS' ? 'SUCCESS' : result.status === 'PENDING' ? 'PENDING' : 'FAILED',
        completedAt: result.status !== 'PENDING' ? new Date() : null,
      },
    });

    const newStatus: PaymentStatus =
      result.status === 'SUCCESS' ? 'SUCCEEDED' : result.status === 'PENDING' ? 'PROCESSING' : 'FAILED';

    return this.prisma.paymentInstruction.update({
      where: { id: instruction.id },
      data: { status: newStatus },
      include: { executions: { orderBy: { attempt: 'desc' }, take: 1 } },
    });
  }

  async submitFromCollect(dto: {
    billId: string;
    billerId: string;
    organizationId: string;
    rail: CreatePaymentDto['rail'];
    idempotencyKey: string;
    amountMinor: number;
    currency: string;
    payer: Record<string, unknown>;
    description?: string;
    sourceReference?: string;
    metadata?: Record<string, unknown>;
  }) {
    const merchant = await this.prisma.merchant.findFirst({
      where: {
        collectBillerId: dto.billerId,
        collectOrganizationId: dto.organizationId,
        status: 'ACTIVE',
      },
      select: { id: true },
    });
    if (!merchant) {
      throw new UnprocessableEntityException(
        `No active Transact merchant is linked to Collect biller ${dto.billerId}`,
      );
    }

    const apiClient = await this.ensureCollectApiClient(merchant.id);

    return this.submit(
      {
        direction: 'DEBIT' as CreatePaymentDto['direction'],
        rail: dto.rail as CreatePaymentDto['rail'],
        idempotencyKey: dto.idempotencyKey,
        amountMinor: dto.amountMinor,
        currency: dto.currency,
        payer: dto.payer as Prisma.InputJsonObject,
        sourceReference: dto.sourceReference,
        description: dto.description,
        metadata: {
          ...(dto.metadata ?? {}),
          billId: dto.billId,
          billerId: dto.billerId,
          organizationId: dto.organizationId,
        },
      },
      {
        merchantId: merchant.id,
        apiClientId: apiClient.id,
        sourceSystem: 'GOLINK_COLLECT',
      },
    );
  }

  async dispatchWebhook(paymentInstructionId: string, eventType: 'payment.succeeded' | 'payment.failed' | 'payment.created' | 'payment.cancelled' | 'payment.refunded'): Promise<void> {
    await this.webhooks.dispatch(paymentInstructionId, eventType);
  }

  async refund(id: string, merchantId: string, amountMinor?: number, reason?: string) {
    // 1. Find original payment scoped to calling merchant
    const instruction = await this.prisma.paymentInstruction.findFirst({
      where: { id, merchantId },
      include: { executions: { orderBy: { attempt: 'desc' }, take: 1 } },
    });
    if (!instruction) throw new NotFoundException(`Payment ${id} not found`);

    if (instruction.status !== 'SUCCEEDED') {
      throw new UnprocessableEntityException(
        `Only SUCCEEDED payments can be refunded (current status: ${instruction.status})`,
      );
    }

    const originalAmountMinor = Math.round(Number(instruction.amount) * 100);
    const refundAmountMinor = amountMinor ?? originalAmountMinor;

    if (refundAmountMinor > originalAmountMinor) {
      throw new UnprocessableEntityException(
        `Refund amount ${refundAmountMinor} exceeds original payment amount ${originalAmountMinor}`,
      );
    }

    // 2. Block completed and unresolved refunds; an uncertain outcome must not
    // authorize another request. Concurrent refund reservation still needs hardening.
    const existingSucceeded = await this.prisma.paymentInstruction.findFirst({
      where: { merchantId, sourceReference: `refund:${id}`, direction: 'CREDIT', status: { in: ['SUCCEEDED', 'PENDING', 'PROCESSING'] } },
    });
    if (existingSucceeded) {
      throw new UnprocessableEntityException(
        `A refund for payment ${id} already exists (refund id: ${existingSucceeded.id})`,
      );
    }
    // Count prior attempts so we can generate a unique idempotency key per retry
    const priorAttempts = await this.prisma.paymentInstruction.count({
      where: { merchantId, sourceReference: `refund:${id}`, direction: 'CREDIT' },
    });

    // 3. PSP config + original PSP reference
    const pspConfig = await this.prisma.merchantPspConfig.findUnique({
      where: { merchantId_rail: { merchantId, rail: instruction.rail } },
    });
    if (!pspConfig || !pspConfig.isActive) {
      throw new UnprocessableEntityException(`No active PSP config for rail ${instruction.rail}`);
    }

    const originalExecution = instruction.executions[0];
    if (!originalExecution?.pspReference) {
      throw new UnprocessableEntityException(
        `Cannot refund payment ${id} — no PSP reference found on the original execution`,
      );
    }

    // 4. Create CREDIT instruction to record the refund
    const refundInstruction = await this.prisma.paymentInstruction.create({
      data: {
        merchantId,
        apiClientId: instruction.apiClientId,
        direction: 'CREDIT',
        rail: instruction.rail,
        sourceSystem: instruction.sourceSystem,
        sourceReference: `refund:${id}`,
        idempotencyKey: `refund:${id}:${refundAmountMinor}:${priorAttempts}`,
        payer: instruction.payer ?? Prisma.JsonNull,
        payee: instruction.payee ?? Prisma.JsonNull,
        amount: refundAmountMinor / 100,
        currency: instruction.currency,
        description: reason ? `Refund: ${reason}` : `Refund of payment ${id}`,
        metadata: { originalPaymentId: id, reason: reason ?? null },
        status: 'PENDING',
      },
    });

    const execution = await this.prisma.paymentExecution.create({
      data: {
        paymentInstructionId: refundInstruction.id,
        attempt: 1,
        pspRail: instruction.rail,
        pspMerchantConfigId: pspConfig.id,
        requestPayload: {},
        status: 'PENDING',
      },
    });

    // 5. Execute refund against PSP
    const provider = this.pspRegistry.get(instruction.rail);
    const result = await provider.refund({
      paymentId: refundInstruction.id,
      merchantId: instruction.merchantId,
      originalPspReference: originalExecution.pspReference,
      amountMinor: refundAmountMinor,
      currency: instruction.currency,
      merchantReference: refundInstruction.id,
      pspConfig: pspConfig.config as Record<string, unknown>,
    });

    this.logger.log(`Refund paymentId=${id} refundId=${refundInstruction.id} status=${result.status}`);

    // 6. Update execution and instruction
    await this.prisma.paymentExecution.update({
      where: { id: execution.id },
      data: {
        pspReference: result.pspReference,
        responsePayload: result.rawResponse as object ?? {},
        requestPayload: { originalPspReference: originalExecution.pspReference, amountMinor: refundAmountMinor } as object,
        status: result.status,
        completedAt: result.status === 'PENDING' ? null : new Date(),
      },
    });

    const newStatus: PaymentStatus = result.status === 'SUCCESS' ? 'SUCCEEDED' : result.status === 'PENDING' ? 'PROCESSING' : 'FAILED';

    const updated = await this.prisma.paymentInstruction.update({
      where: { id: refundInstruction.id },
      data: { status: newStatus },
    });

    // 7. Fire webhook and event
    if (newStatus === 'SUCCEEDED') {
      await this.webhooks.dispatch(refundInstruction.id, 'payment.refunded');
    }

    await this.publisher.recordPaymentOutcome({
      paymentId: refundInstruction.id,
      billId: this.getBillId(instruction.metadata),
      merchantId,
      previousStatus: 'PENDING',
      newStatus,
      rail: instruction.rail,
      pspReference: result.pspReference,
      failureReason: result.failureReason,
    });

    return {
      ...updated,
      originalPaymentId: id,
      failureReason: result.failureReason ?? undefined,
    };
  }

  async settleSplits(paymentInstructionId: string): Promise<void> {
    await this.prisma.$transaction(async tx => {
      await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtextextended(${`payment-result:${paymentInstructionId}`}, 0))`;
      await settlePaymentSplits(tx, paymentInstructionId);
    });
  }

  async reconciliationQueue(limit = 100, offset = 0) {
    if (!Number.isInteger(limit) || limit < 1 || limit > 500 || !Number.isInteger(offset) || offset < 0) throw new BadRequestException('Invalid pagination');
    return this.prisma.paymentInstruction.findMany({
      where: { status: { in: ['PENDING', 'PROCESSING'] }, executions: { some: {} } },
      orderBy: [{ createdAt: 'asc' }, { id: 'asc' }], take: limit, skip: offset,
      select: { id: true, merchantId: true, rail: true, status: true, amount: true, currency: true, createdAt: true,
        executions: { orderBy: { attempt: 'desc' }, take: 1, select: { id: true, pspReference: true, status: true, executedAt: true } } },
    });
  }

  async reconcile(id: string, actorId: string) {
    // Persist actor and intent before a status query can change financial state.
    const audit = await this.prisma.apiLog.create({ data: { method: 'POST', path: `/admin/payments/${id}/reconcile`, statusCode: 202, durationMs: 0, requestBody: { actorId, paymentId: id, action: 'payments.reconcile' } } });
    const started = Date.now();
    try {
      const outcome = await reconcilePayment(this.prisma, this.pspRegistry, this.webhooks, id);
      await this.prisma.apiLog.update({ where: { id: audit.id }, data: { statusCode: 200, durationMs: Date.now() - started, responseBody: outcome } });
      return outcome;
    } catch (error) {
      await this.prisma.apiLog.update({ where: { id: audit.id }, data: { statusCode: error instanceof NotFoundException ? 404 : 500, durationMs: Date.now() - started } });
      throw error;
    }
  }

  /** When each execution last had a callback-triggered status lookup (per process). */
  private readonly callbackLookups = new Map<string, number>();

  /**
   * Provider callback. Unauthenticated by design: C-Pay, M-PESA and EcoCash cannot send GoLink
   * credentials, and a callback is only a wake-up signal. Its claimed status is never evidence:
   * GoLink looks the payment up with the provider and trusts only that answer. The worst a forged
   * callback can do is make that lookup happen early, so lookups are throttled per payment and
   * unknown references get the same acknowledgement as known ones (nothing to probe).
   */
  async handlePspCallback(rail: string, body: unknown): Promise<Record<string, unknown>> {
    if (!['MPESA', 'ECOCASH', 'CPAY'].includes(rail)) throw new BadRequestException('Unsupported callback rail');
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new BadRequestException('Invalid callback body');
    const payload = body as Record<string, unknown>;
    const fields = rail === 'MPESA' ? ['input_OriginalConversationID'] : rail === 'CPAY' ? ['cPayTransactionId', 'extTransactionId', 'requestReference', 'CPayTransactionId', 'ExtTransactionId'] : ['transactionId', 'transaction_id', 'request_id'];
    const refs: string[] = [];
    for (const field of fields) {
      const value = payload[field];
      if (value === undefined || value === null) continue;
      if (typeof value !== 'string' || !value.trim() || value.length > 256) throw new BadRequestException('Invalid callback reference');
      refs.push(value);
    }
    if (!refs.length) throw new BadRequestException('Missing callback reference');
    const ack = rail === 'MPESA'
      ? this.mpesaAck(refs[0], typeof payload['input_ThirdPartyConversationID'] === 'string' ? payload['input_ThirdPartyConversationID'] : '')
      : { accepted: true };

    const executions = await this.prisma.paymentExecution.findMany({
      where: { pspRail: rail as CreatePaymentDto['rail'], pspReference: { in: refs }, paymentInstruction: { rail: rail as CreatePaymentDto['rail'] } },
      take: 2,
    });
    if (executions.length !== 1) {
      this.logger.warn(`${rail} callback ignored: ${executions.length ? 'ambiguous' : 'unknown'} reference`);
      return ack;
    }
    const execution = executions[0];
    const latest = await this.prisma.paymentExecution.findFirst({ where: { paymentInstructionId: execution.paymentInstructionId }, orderBy: { attempt: 'desc' } });
    if (latest?.id !== execution.id) {
      this.logger.warn(`${rail} callback ignored: superseded attempt paymentId=${execution.paymentInstructionId}`);
      return ack;
    }
    const now = Date.now();
    const last = this.callbackLookups.get(execution.id);
    if (last !== undefined && now - last < CALLBACK_LOOKUP_INTERVAL_MS) return ack;
    this.callbackLookups.set(execution.id, now);
    if (this.callbackLookups.size > 10_000) {
      for (const [id, at] of this.callbackLookups) if (now - at >= CALLBACK_LOOKUP_INTERVAL_MS) this.callbackLookups.delete(id);
    }

    this.logger.log(`${rail} callback: checking status paymentId=${execution.paymentInstructionId}`);
    await reconcilePayment(this.prisma, this.pspRegistry, this.webhooks, execution.paymentInstructionId);
    return ack;
  }

  private mpesaAck(conversationId: string, thirdPartyConvId: string): Record<string, unknown> {
    return {
      output_OriginalConversationID: conversationId,
      output_ResponseCode: '0',
      output_ResponseDesc: 'Successfully Accepted Result',
      output_ThirdPartyConversationID: thirdPartyConvId,
    };
  }
}
