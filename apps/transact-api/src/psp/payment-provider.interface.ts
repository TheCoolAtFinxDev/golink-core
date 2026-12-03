export type PspRail = 'CARD' | 'MPESA' | 'ECOCASH' | 'EFT' | 'CPAY' | 'PAYSLIP';
export type PaymentDirection = 'DEBIT' | 'CREDIT';
export type ExecutionStatus = 'SUCCESS' | 'FAILED' | 'PENDING';

/**
 * Semantic transaction types the gateway understands.
 * Each PSP declares which of these it supports via `capabilities`.
 */
export type TransactionType =
  | 'C2B'              // Customer pays merchant via USSD push or OTP (M-PESA, EcoCash, C-Pay)
  | 'B2C'              // Merchant disburses to customer mobile wallet (M-PESA B2C, C-Pay wallet top-up)
  | 'B2B'              // Merchant pays business via shortcode (M-PESA B2B)
  | 'DIRECT_DEBIT'     // Silent mandate-based debit — no customer USSD (M-PESA)
  | 'CARD_CIT'         // Card payment, customer-initiated with full PAN (iVeri)
  | 'CARD_MIT'         // Card payment, merchant-initiated via stored token (iVeri)
  | 'EFT_BATCH'        // Bank EFT via Nedbank CPS SFTP batch
  | 'PAYROLL_PAYSLIP'; // Payslip distribution batch

export interface ThreeDsData {
  eci?: string;
  cavv?: string;
  transactionId?: string;
  authenticationId?: string;
  protocolVersion?: string;
  electronicCommerceIndicator?: string;
}

export interface StoredTokenData {
  transactionIndex?: string;
  maskedPan?: string;
  expiryMMYY?: string;
  mobileNumber?: string;
  accountNumber?: string;
  bankCode?: string;
  // M-PESA Direct Debit mandate
  mandateId?: string;
  msisdnToken?: string;
  mandateReference?: string;
}

export interface CitCardData {
  pan: string;
  expiryMMYY: string;
  threeDs?: ThreeDsData;
}

export interface ExecuteParams {
  paymentId: string;
  merchantId: string;
  direction: PaymentDirection;
  transactionType: TransactionType;
  amountMinor: number;
  currency: string;
  payer: Record<string, unknown>;
  payee: Record<string, unknown>;
  merchantReference: string;
  pspConfig: Record<string, unknown>;
  cardData?: CitCardData;
  storedToken?: StoredTokenData;
  /** EFT (Nedbank CPS) only: business date (YYYYMMDD) the collection/payment should go out on.
   *  The item is queued and joins the file generated on that date. Defaults to today. */
  scheduledDate?: string;
}

/**
 * Derives the semantic transaction type from execution parameters + rail.
 * Called in PaymentsService before execute() to check the capability matrix.
 */
export function resolveTransactionType(params: Omit<ExecuteParams, 'transactionType'>, rail: PspRail): TransactionType {
  switch (rail) {
    case 'EFT':     return 'EFT_BATCH';
    case 'PAYSLIP': return 'PAYROLL_PAYSLIP';
    case 'CARD':
      return params.storedToken?.transactionIndex ? 'CARD_MIT' : 'CARD_CIT';
    default: {
      // MPESA, ECOCASH, CPAY — distinguish by direction and payload shape
      if (params.direction === 'DEBIT') {
        if (params.storedToken?.mandateId) return 'DIRECT_DEBIT';
        return 'C2B';
      }
      // CREDIT: B2B if payee has a shortCode, otherwise B2C to phone wallet
      if (params.payee['shortCode']) return 'B2B';
      return 'B2C';
    }
  }
}

export interface GetStatusParams {
  paymentId: string;
  merchantId: string;
  pspReference: string;
  pspConfig: Record<string, unknown>;
  /** When the provider request was sent; providers that look transactions up by date need it. */
  initiatedAt?: Date;
}

export interface RefundParams {
  paymentId: string;
  merchantId: string;
  originalPspReference: string;
  amountMinor: number;
  currency: string;
  merchantReference: string;
  pspConfig: Record<string, unknown>;
}

export interface PaymentExecutionResult {
  status: ExecutionStatus;
  pspReference: string | null;
  failureReason: string | null;
  rawResponse: unknown;
  /** CPS (EFT) only — links this PaymentExecution to the CpsTransaction line item so the
   *  inbound ACK/NACK/UNPAID pipeline can resolve status independently of the payment poller. */
  cpsTransactionId?: string;
}

export interface CreateMandateParams {
  merchantId: string;
  customerPhone: string;
  agreedTC: boolean;
  thirdPartyReference: string;
  pspConfig: Record<string, unknown>;
  frequency?: string;
  firstPaymentDate?: string;
  startRangeOfDays?: string;
  endRangeOfDays?: string;
  expiryDate?: string;
}

export interface CreateMandateResult {
  success: boolean;
  mandateId?: string;
  msisdnToken?: string;
  transactionReference?: string;
  failureReason?: string;
  rawResponse: unknown;
}

export interface QueryBeneficiaryParams {
  merchantId: string;
  customerPhone: string;
  pspConfig: Record<string, unknown>;
}

export interface QueryBeneficiaryResult {
  found: boolean;
  firstName?: string;
  lastName?: string;
  failureReason?: string;
}

export interface QueryDirectDebitParams {
  merchantId: string;
  mandateId: string;
  msisdnToken: string;
  mandateReference: string;
  currency: string;
  checkBalance?: boolean;
  balanceAmount?: number;
  customerMsisdn?: string;
  pspConfig: Record<string, unknown>;
}

export interface QueryDirectDebitResult {
  found: boolean;
  mandateStatus?: string;
  accountStatus?: string;
  sufficientBalance?: boolean;
  firstPaymentDate?: string;
  frequency?: string;
  paymentDayFrom?: string;
  paymentDayTo?: string;
  expiryDate?: string;
  failureReason?: string;
}

export interface CancelDirectDebitParams {
  merchantId: string;
  mandateId: string;
  msisdnToken: string;
  mandateReference: string;
  customerMsisdn?: string;
  pspConfig: Record<string, unknown>;
}

export interface CancelDirectDebitResult {
  success: boolean;
  failureReason?: string;
}

/**
 * Second step of an OTP-confirmed collection (C-Pay `payment` + `confirm` flow).
 * `pspReference` is the extTransactionId/cPayTransactionId returned by the initiating execute() call.
 */
export interface ConfirmOtpParams {
  paymentId: string;
  merchantId: string;
  pspReference: string;
  otp: string;
  amountMinor: number;
  currency: string;
  payer: Record<string, unknown>;
  pspConfig: Record<string, unknown>;
}

export interface PaymentProvider {
  readonly rail: PspRail;
  readonly capabilities: ReadonlySet<TransactionType>;
  execute(params: ExecuteParams): Promise<PaymentExecutionResult>;
  getStatus(params: GetStatusParams): Promise<PaymentExecutionResult>;
  refund(params: RefundParams): Promise<PaymentExecutionResult>;
  createMandate?(params: CreateMandateParams): Promise<CreateMandateResult>;
  queryBeneficiary?(params: QueryBeneficiaryParams): Promise<QueryBeneficiaryResult>;
  queryDirectDebit?(params: QueryDirectDebitParams): Promise<QueryDirectDebitResult>;
  cancelDirectDebit?(params: CancelDirectDebitParams): Promise<CancelDirectDebitResult>;
  confirmOtp?(params: ConfirmOtpParams): Promise<PaymentExecutionResult>;
}
