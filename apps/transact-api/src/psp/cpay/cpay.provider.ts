import { uncertainOutcome } from '../uncertain-outcome';
import { Injectable, Logger } from '@nestjs/common';
import axios from 'axios';
import * as crypto from 'crypto';
import * as https from 'https';
import type {
  ConfirmOtpParams,
  ExecuteParams,
  GetStatusParams,
  PaymentExecutionResult,
  PaymentProvider,
  PspRail,
  RefundParams,
  TransactionType,
} from '../payment-provider.interface';
import type { CpayConfig, CpayTransactionResponse, CpayStatusResponse } from './cpay.types';

// Trust an approved private CA through NODE_EXTRA_CA_CERTS when needed in UAT.
const httpsAgent = new https.Agent({ rejectUnauthorized: true });

/**
 * C-Pay ("Chaperone Payments") exposes two independent collection mechanisms and one
 * disbursement mechanism, per the v1.1 OpenAPI spec:
 *  - C2B via OTP:        POST /api/cpaypayments/payment  then POST /api/cpaypayments/confirm
 *  - C2B via USSD push:  POST /api/cpaypayments/paymentrequest/async/transactions ("Pay Merchant")
 *  - B2C disbursement:   POST /api/disbursements/wallet-topup-advance — can cross-wallet into
 *                         mpesa/ecocash/mywallet/khetsi, or C-Pay's own wallet when omitted.
 * Direction on ExecuteParams selects collection vs disbursement; payer.otpMedium selects
 * OTP vs USSD-push within a collection.
 */
@Injectable()
export class CpayPaymentProvider implements PaymentProvider {
  readonly rail: PspRail = 'CPAY';
  readonly capabilities: ReadonlySet<TransactionType> = new Set(['C2B', 'B2C']);
  private readonly logger = new Logger(CpayPaymentProvider.name);

  private parseConfig(raw: Record<string, unknown>): CpayConfig {
    return raw as unknown as CpayConfig;
  }

  /** C-Pay responses inconsistently use PascalCase (errors) and camelCase (success). Pick whichever is set. */
  private pick(obj: Record<string, unknown> | null | undefined, camel: string, pascal: string): string | undefined {
    if (!obj) return undefined;
    return (obj[camel] ?? obj[pascal]) as string | undefined;
  }

  private parseResp(data: CpayTransactionResponse): Record<string, unknown> {
    // Some endpoints wrap in 'return', others return top-level fields
    return (data.return as Record<string, unknown> | undefined) ?? (data as unknown as Record<string, unknown>);
  }

  /**
   * C-Pay expects the short 8-digit local format (no country code, no leading 0).
   * e.g. +26663607190 → 63607190, 26663607190 → 63607190, 063607190 → 63607190
   */
  private normalizeMsisdn(msisdn: string): string {
    return msisdn.replace(/^\+?266/, '').replace(/^0/, '');
  }

  /**
   * Checksum = hex(HMAC-SHA256(extTransactionId + clientCode + amount + msisdn, clientSecret))
   * Confirmed against /api/cpaypayments/getchecksum — field order and hex encoding verified.
   * Initiation: extTransactionId + clientCode + amount + msisdn
   * Confirmation (OTP): extTransactionId + clientCode + amount + msisdn + otp
   */
  private buildChecksum(config: CpayConfig, extTransactionId: string, amount: string, msisdn: string, otp?: string): string {
    const data = `${extTransactionId}${config.clientCode}${amount}${msisdn}${otp ?? ''}`;
    return crypto.createHmac('sha256', config.clientSecret).update(data).digest('hex');
  }

  /**
   * C-Pay refuses a request with a 4xx and a reasonCode (bad checksum, missing field, unknown
   * wallet, insufficient funds, wrong or expired OTP). That answer is final: the request was
   * rejected, so no money moved. A timeout, a 5xx, 408, 429, or 409 (this extTransactionId already
   * exists, so an earlier attempt may have gone through) stays unresolved for reconciliation.
   * Callers add statuses that are not refusals on their endpoint.
   */
  private httpFailure(err: unknown, context: string, paymentId: string, pspReference: string | null = null, unresolved: number[] = []): PaymentExecutionResult {
    const e = err as { response?: { status?: number; data?: unknown }; message?: string };
    const status = e?.response?.status;
    this.logger.error(`C-Pay ${context} failed paymentId=${paymentId} status=${status ?? 'none'}`, e?.message);
    if (!status || status < 400 || status >= 500 || [408, 409, 429, ...unresolved].includes(status)) return uncertainOutcome(pspReference);
    const data = e.response?.data;
    const body = data && typeof data === 'object' ? this.parseResp(data as CpayTransactionResponse) : null;
    // Model-validation failures come back as ASP.NET ProblemDetails: { title, errors: { field: [msg] } }.
    const problem = data as { title?: string; errors?: Record<string, string[]> } | undefined;
    const validation = problem?.errors ? Object.values(problem.errors).flat().join('; ') : undefined;
    const desc = this.pick(body, 'description', 'Description') ?? validation ?? problem?.title;
    const reasonCode = this.pick(body, 'reasonCode', 'ReasonCode');
    const detail = [desc, reasonCode && reasonCode !== desc ? `(${reasonCode})` : null].filter(Boolean).join(' ');
    return { status: 'FAILED', pspReference, failureReason: detail || `C-Pay ${context} rejected (HTTP ${status})`, rawResponse: data ?? null };
  }

  /** Our reference at C-Pay. Derived from the payment id, so every attempt and status check agree on it. */
  private extTransactionId(paymentId: string): string {
    return `GLNK-${paymentId.replace(/-/g, '').slice(0, 16)}`;
  }

  /** C-Pay files transactions by Lesotho calendar date, so a status query must use the day the request was sent. */
  private maseruDate(at: Date): string {
    return new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Maseru', year: 'numeric', month: '2-digit', day: '2-digit' }).format(at);
  }

  async execute(params: ExecuteParams): Promise<PaymentExecutionResult> {
    const config = this.parseConfig(params.pspConfig);

    if (params.direction === 'CREDIT') {
      return this.executeDisbursement(params, config);
    }

    const otpMedium = params.payer['otpMedium'] as string | undefined;
    return otpMedium
      ? this.initiateOtpCollection(params, config, otpMedium)
      : this.initiateUssdCollection(params, config);
  }

  // C2B — customer dials C-Pay USSD / receives a push prompt and selects "Pay Merchant"
  private async initiateUssdCollection(params: ExecuteParams, config: CpayConfig): Promise<PaymentExecutionResult> {
    const raw = (params.payer['phone'] ?? params.payer['mobileNumber']) as string | undefined;
    if (!raw) {
      return { status: 'FAILED', pspReference: null, failureReason: 'payer.phone required for C-Pay collection', rawResponse: null };
    }
    const msisdn = this.normalizeMsisdn(raw);

    const extTransactionId = this.extTransactionId(params.paymentId);
    const amount = (params.amountMinor / 100).toFixed(2);
    const checksum = this.buildChecksum(config, extTransactionId, amount, msisdn);
    const redirectUrl = `${config.callbackBaseUrl}/api/psp/cpay/callback`;

    try {
      const { data } = await axios.post<CpayTransactionResponse>(
        `${config.baseUrl}/api/cpaypayments/paymentrequest/async/transactions`,
        {
          transactionRequest: {
            extTransactionId,
            clientCode: config.clientCode,
            msisdn,
            amount,
            shortDescription: (params.payer['description'] as string ?? params.paymentId.slice(0, 20)).slice(0, 20),
            checksum,
            currency: params.currency ?? 'LSL',
            redirectUrl,
          },
        },
        { headers: { Authorization: config.apiKey, 'Content-Type': 'application/json' }, httpsAgent, timeout: 30_000 },
      );

      const resp = this.parseResp(data);
      const statusCode = this.pick(resp, 'statusCode', 'StatusCode');
      const prsStatus = this.pick(resp, 'paymentRequestStatus', 'PaymentRequestStatus');

      if (statusCode === '200' || prsStatus === 'open') {
        const ref = this.pick(resp, 'cPayTransactionId', 'CPayTransactionId') ?? extTransactionId;
        return { status: 'PENDING', pspReference: ref, failureReason: null, rawResponse: data };
      }
      const desc = this.pick(resp, 'description', 'Description');
      return { status: 'FAILED', pspReference: null, failureReason: desc ?? `C-Pay error ${statusCode}`, rawResponse: data };
    } catch (err: unknown) {
      // 424 here can mean only that the USSD push could not be delivered: UAT on 4 Dec 2026 answered
      // 424 "Unable to send the USSD push" yet left the request OPEN (payable by dialling C-Pay's
      // USSD menu > Pay Merchant). Failing it would let a customer pay a payment GoLink calls failed.
      return this.httpFailure(err, 'USSD collection', params.paymentId, this.extTransactionId(params.paymentId), [424]);
    }
  }

  // C2B — OTP-confirmed collection. Returns PENDING after sending the OTP; caller must
  // follow up with confirmOtp() once the customer reads it back.
  private async initiateOtpCollection(params: ExecuteParams, config: CpayConfig, otpMedium: string): Promise<PaymentExecutionResult> {
    const raw = (params.payer['phone'] ?? params.payer['mobileNumber']) as string | undefined;
    if (!raw) {
      return { status: 'FAILED', pspReference: null, failureReason: 'payer.phone required for C-Pay collection', rawResponse: null };
    }
    const msisdn = this.normalizeMsisdn(raw);

    const extTransactionId = this.extTransactionId(params.paymentId);
    const amount = (params.amountMinor / 100).toFixed(2);
    const checksum = this.buildChecksum(config, extTransactionId, amount, msisdn);
    const redirectUrl = `${config.callbackBaseUrl}/api/psp/cpay/callback`;

    try {
      const { data } = await axios.post<CpayTransactionResponse>(
        `${config.baseUrl}/api/cpaypayments/payment`,
        {
          transactionRequest: {
            extTransactionId,
            clientCode: config.clientCode,
            msisdn,
            amount,
            shortDescription: (params.payer['description'] as string ?? params.paymentId.slice(0, 20)).slice(0, 20),
            checksum,
            currency: params.currency ?? 'LSL',
            otpMedium,
            redirectUrl,
          },
        },
        { headers: { Authorization: config.apiKey, 'Content-Type': 'application/json' }, httpsAgent, timeout: 30_000 },
      );

      const resp = this.parseResp(data);
      const statusCode = this.pick(resp, 'statusCode', 'StatusCode');

      if (statusCode === '200') {
        // pspReference is extTransactionId — confirmOtp() needs it to complete the flow.
        const ref = this.pick(resp, 'extTransactionId', 'ExtTransactionId') ?? extTransactionId;
        return { status: 'PENDING', pspReference: ref, failureReason: null, rawResponse: data };
      }
      const desc = this.pick(resp, 'description', 'Description');
      return { status: 'FAILED', pspReference: null, failureReason: desc ?? `C-Pay error ${statusCode}`, rawResponse: data };
    } catch (err: unknown) {
      return this.httpFailure(err, 'OTP initiate', params.paymentId);
    }
  }

  async confirmOtp(params: ConfirmOtpParams): Promise<PaymentExecutionResult> {
    const config = this.parseConfig(params.pspConfig);
    const amount = (params.amountMinor / 100).toFixed(2);
    const raw = (params.payer['phone'] ?? params.payer['mobileNumber']) as string | undefined;
    const msisdn = raw ? this.normalizeMsisdn(raw) : undefined;
    const checksum = this.buildChecksum(config, params.pspReference, amount, msisdn ?? '', params.otp);

    try {
      const { data } = await axios.post<CpayTransactionResponse>(
        `${config.baseUrl}/api/cpaypayments/confirm`,
        {
          transactionRequest: {
            extTransactionId: params.pspReference,
            clientCode: config.clientCode,
            msisdn,
            amount,
            otp: params.otp,
            checksum,
            currency: params.currency ?? 'LSL',
          },
        },
        { headers: { Authorization: config.apiKey, 'Content-Type': 'application/json' }, httpsAgent, timeout: 30_000 },
      );

      const resp = this.parseResp(data);
      const statusCode = this.pick(resp, 'statusCode', 'StatusCode');
      const prsStatus = this.pick(resp, 'paymentRequestStatus', 'PaymentRequestStatus');
      const reasonCode = this.pick(resp, 'reasonCode', 'ReasonCode');
      const success = statusCode === '0000' || statusCode === '200'
        || prsStatus === 'processed' || reasonCode === 'paymentSuccessful';
      const ref = this.pick(resp, 'cPayTransactionId', 'CPayTransactionId') ?? params.pspReference;
      const desc = this.pick(resp, 'description', 'Description');

      return {
        status: success ? 'SUCCESS' : 'FAILED',
        pspReference: ref,
        failureReason: success ? null : (desc ?? `C-Pay confirm error ${statusCode}`),
        rawResponse: data,
      };
    } catch (err: unknown) {
      return this.httpFailure(err, 'OTP confirm', params.paymentId, params.pspReference);
    }
  }

  // B2C — disburse to the payee's wallet. destinationOperator lets this cross into
  // mpesa/ecocash/mywallet/khetsi; omitted means C-Pay's own wallet.
  private async executeDisbursement(params: ExecuteParams, config: CpayConfig): Promise<PaymentExecutionResult> {
    const raw = (params.payee['phone'] ?? params.payee['mobileNumber']) as string | undefined;
    if (!raw) {
      return { status: 'FAILED', pspReference: null, failureReason: 'payee.phone required for C-Pay disbursement', rawResponse: null };
    }
    const msisdn = this.normalizeMsisdn(raw);

    const extTransactionId = this.extTransactionId(params.paymentId);
    const amount = (params.amountMinor / 100).toFixed(2);
    const checksum = this.buildChecksum(config, extTransactionId, amount, msisdn);
    const redirectUrl = `${config.callbackBaseUrl}/api/psp/cpay/callback`;
    const destinationOperator = params.payee['walletOperator'] as string | undefined;
    const recipientKyc = params.payee['kyc'] as Record<string, unknown> | undefined;

    try {
      const { data } = await axios.post<CpayTransactionResponse>(
        `${config.baseUrl}/api/disbursements/wallet-topup-advance`,
        // This endpoint nests the request twice. Verified against UAT on 3 Dec 2026: a single
        // transactionRequest fails with HTTP 500 "Object reference not set" and creates nothing.
        { transactionRequest: {
          transactionRequest: {
            extTransactionId,
            clientCode: config.clientCode,
            msisdn,
            amount,
            shortDescription: (params.payee['description'] as string ?? params.paymentId.slice(0, 20)).slice(0, 20),
            checksum,
            currency: params.currency ?? 'LSL',
            redirectUrl,
            ...(recipientKyc ? { additionalData: { recipientKyc } } : {}),
          },
        } },
        {
          headers: { Authorization: config.apiKey, 'Content-Type': 'application/json' },
          httpsAgent,
          timeout: 30_000,
          params: {
            destinationWalletNumber: msisdn,
            ...(destinationOperator ? { destinationOperator } : {}),
          },
        },
      );

      const resp = this.parseResp(data);
      const statusCode = this.pick(resp, 'statusCode', 'StatusCode');
      const prsStatus = this.pick(resp, 'paymentRequestStatus', 'PaymentRequestStatus');
      const accepted = statusCode === '0000' || statusCode === '200'
        || prsStatus === 'ACCEPTED' || prsStatus === 'open';

      if (accepted) {
        const ref = this.pick(resp, 'cPayTransactionId', 'CPayTransactionId') ?? extTransactionId;
        return { status: 'PENDING', pspReference: ref, failureReason: null, rawResponse: data };
      }
      const desc = this.pick(resp, 'description', 'Description');
      return { status: 'FAILED', pspReference: null, failureReason: desc ?? `C-Pay disbursement error ${statusCode}`, rawResponse: data };
    } catch (err: unknown) {
      // On wallet-topup-advance, 424 means an external service (e.g. the destination wallet) was
      // unavailable, so the payout's fate is unknown: failing it could invite a second payout.
      return this.httpFailure(err, 'disbursement', params.paymentId, null, [424]);
    }
  }

  async getStatus(params: GetStatusParams): Promise<PaymentExecutionResult> {
    const config = this.parseConfig(params.pspConfig);
    const dateTime = this.maseruDate(params.initiatedAt ?? new Date());
    // transaction-status looks up OUR extTransactionId. The saved pspReference can be C-Pay's own
    // cPayTransactionId (USSD push and disbursements return one), which it would not find.
    const requestReference = this.extTransactionId(params.paymentId);

    try {
      const { data } = await axios.get<CpayStatusResponse>(
        `${config.baseUrl}/api/cpaypayments/transaction-status`,
        {
          headers: { Authorization: config.apiKey },
          params: { requestReference, dateTime },
          httpsAgent,
          timeout: 15_000,
        },
      );

      // Documented both flat camelCase and wrapped in `return` with PascalCase.
      const resp = this.parseResp(data as unknown as CpayTransactionResponse);
      const prsStatus = this.pick(resp, 'paymentRequestStatus', 'PaymentRequestStatus') ?? '';
      const finalStatus = this.resolveStatus(prsStatus);
      const ref = this.pick(resp, 'cPayTransactionId', 'CPayTransactionId') ?? params.pspReference;
      const desc = this.pick(resp, 'description', 'Description');
      return {
        status: finalStatus,
        pspReference: ref,
        failureReason: finalStatus === 'FAILED' ? (desc ?? 'Payment denied') : null,
        rawResponse: data,
      };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      this.logger.error(`C-Pay status check failed paymentId=${params.paymentId}`, msg);
      return { status: 'PENDING', pspReference: params.pspReference, failureReason: null, rawResponse: null };
    }
  }

  async refund(_params: RefundParams): Promise<PaymentExecutionResult> {
    return {
      status: 'FAILED',
      pspReference: null,
      failureReason: 'C-Pay refunds must be processed via the C-Pay merchant portal',
      rawResponse: null,
    };
  }

  resolveStatus(paymentRequestStatus: string): 'SUCCESS' | 'FAILED' | 'PENDING' {
    switch (paymentRequestStatus?.toLowerCase()) {
      case 'processed':
      case 'success':
        return 'SUCCESS';
      case 'denied':
      case 'canceled':
      case 'cancelled':
      case 'expired':
      case 'reversed':
      case 'failed':
        return 'FAILED';
      default:
        return 'PENDING';
    }
  }
}
