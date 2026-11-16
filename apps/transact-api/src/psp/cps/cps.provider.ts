import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { businessDate } from '../../common/time.util';
import { CpsTransactionStatus, CpsTransactionType } from '../../../generated/prisma';
import type {
  ExecuteParams,
  GetStatusParams,
  PaymentExecutionResult,
  PaymentProvider,
  PspRail,
  RefundParams,
  TransactionType,
} from '../payment-provider.interface';
import { CpsConfig } from './cps.types';

const EXECUTION_STATUS_FROM_CPS: Record<string, PaymentExecutionResult['status']> = {
  [CpsTransactionStatus.ACCEPTED]: 'SUCCESS',
  [CpsTransactionStatus.SETTLED]: 'SUCCESS',
  [CpsTransactionStatus.REJECTED]: 'FAILED',
  [CpsTransactionStatus.UNPAID]: 'FAILED',
  [CpsTransactionStatus.FAILED]: 'FAILED',
};

@Injectable()
export class CpsPaymentProvider implements PaymentProvider {
  readonly rail: PspRail = 'EFT';
  readonly capabilities: ReadonlySet<TransactionType> = new Set(['EFT_BATCH']);
  private readonly logger = new Logger(CpsPaymentProvider.name);

  constructor(private readonly prisma: PrismaService) {}

  // Collections are batch-centred: execute() only validates and QUEUES the item. It joins a
  // multi-item CPS file when one is generated for the merchant — by the scheduled run or an
  // admin "Generate now" (see CpsBatchGenerationService). Nedbank only accepts an action date of
  // the day the file is processed, so the final action date is stamped at generation time.
  async execute(params: ExecuteParams): Promise<PaymentExecutionResult> {
    const config = params.pspConfig as unknown as CpsConfig;
    const isCredit = params.direction === 'CREDIT';
    const today = businessDate();
    const scheduledDate = params.scheduledDate ?? today;

    if (!/^\d{8}$/.test(scheduledDate)) {
      return { status: 'FAILED', pspReference: null, failureReason: `Invalid CPS scheduledDate ${scheduledDate}`, rawResponse: null };
    }
    if (scheduledDate < today) {
      return { status: 'FAILED', pspReference: null, failureReason: `CPS scheduledDate ${scheduledDate} is in the past (today is ${today})`, rawResponse: null };
    }
    if (!config?.clientProfileNumber || !config?.nominatedAccountNumber || !config?.fileNamePrefix || !config?.clientIndicator) {
      return { status: 'FAILED', pspReference: null, failureReason: 'EFT rail config is missing clientProfileNumber / nominatedAccountNumber / fileNamePrefix / clientIndicator', rawResponse: null };
    }

    // For a CREDIT (payment), the destination is the payee (who receives the funds).
    // For a DEBIT (collection), the destination is the payer (the customer being debited).
    const destinationParty = (isCredit ? params.payee : params.payer) as Record<string, unknown>;
    const destinationBranchCode = destinationParty['bankCode'] as string | undefined;
    const destinationAccount = destinationParty['accountNumber'] as string | undefined;
    const destinationAccountName = destinationParty['name'] as string | undefined;

    if (!destinationBranchCode || !destinationAccount || !destinationAccountName) {
      return {
        status: 'FAILED',
        pspReference: null,
        failureReason: `CPS ${isCredit ? 'payment' : 'collection'} requires ${isCredit ? 'payee' : 'payer'}.bankCode, .accountNumber and .name`,
        rawResponse: null,
      };
    }
    if (!/^\d{1,6}$/.test(destinationBranchCode) || !/^\d{1,16}$/.test(destinationAccount)) {
      return { status: 'FAILED', pspReference: null, failureReason: 'CPS branch code must be up to 6 digits and account number up to 16 digits', rawResponse: null };
    }
    if (params.amountMinor <= 0) {
      return { status: 'FAILED', pspReference: null, failureReason: 'CPS amount must be greater than zero', rawResponse: null };
    }

    // Note: internalReference = paymentId (no attempt suffix). A genuine retry of the same
    // PaymentInstruction hits the unique constraint and fails loudly rather than double-queueing.
    const transaction = await this.prisma.cpsTransaction.create({
      data: {
        merchantId: params.merchantId,
        internalReference: params.paymentId,
        transactionType: isCredit ? CpsTransactionType.CREDIT_9999 : CpsTransactionType.DEBIT_0000,
        destinationBranchCode,
        destinationAccount,
        destinationAccountName: destinationAccountName.toUpperCase().slice(0, 30),
        amount: params.amountMinor / 100,
        actionDate: scheduledDate,
        narrative: params.merchantReference.slice(0, 30),
        clientType: (destinationParty['clientType'] as string | undefined) ?? config.defaultClientType ?? '01',
        serviceType: (destinationParty['serviceType'] as string | undefined) ?? '01',
        status: CpsTransactionStatus.QUEUED,
      },
    });

    this.logger.log(`CPS item queued paymentId=${params.paymentId} cpsTransactionId=${transaction.id} scheduledDate=${scheduledDate}`);

    return {
      status: 'PENDING',
      pspReference: null,
      failureReason: null,
      cpsTransactionId: transaction.id,
      rawResponse: { queued: true, scheduledDate, cpsTransactionId: transaction.id },
    };
  }

  async getStatus(params: GetStatusParams): Promise<PaymentExecutionResult> {
    const transaction = await this.prisma.cpsTransaction.findUnique({
      where: { paymentReferenceNumber: params.pspReference },
    });

    if (!transaction) {
      return { status: 'FAILED', pspReference: params.pspReference, failureReason: 'CpsTransaction not found', rawResponse: null };
    }

    return {
      status: EXECUTION_STATUS_FROM_CPS[transaction.status] ?? 'PENDING',
      pspReference: params.pspReference,
      failureReason: transaction.rejectionReason ?? transaction.unpaidReason ?? null,
      cpsTransactionId: transaction.id,
      rawResponse: { cpsStatus: transaction.status },
    };
  }

  async refund(_params: RefundParams): Promise<PaymentExecutionResult> {
    // CPS credit-batch reversal is a separate, later concern.
    return {
      status: 'FAILED',
      pspReference: null,
      failureReason: 'CPS credit (refund) not yet implemented',
      rawResponse: null,
    };
  }
}
