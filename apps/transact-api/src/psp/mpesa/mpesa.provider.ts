import { uncertainOutcome } from '../uncertain-outcome';
import { Injectable, Logger } from '@nestjs/common';
import { publicEncrypt, constants, createPublicKey, randomUUID } from 'node:crypto';
import axios from 'axios';
import { PspSessionCacheService } from '../psp-session-cache.service';
import type {
  CancelDirectDebitParams,
  CancelDirectDebitResult,
  CreateMandateParams,
  CreateMandateResult,
  ExecuteParams,
  GetStatusParams,
  PaymentExecutionResult,
  PaymentProvider,
  PspRail,
  QueryBeneficiaryParams,
  QueryBeneficiaryResult,
  QueryDirectDebitParams,
  QueryDirectDebitResult,
  RefundParams,
  TransactionType,
} from '../payment-provider.interface';
import type {
  MpesaAuthResponse,
  MpesaB2bResponse,
  MpesaB2cResponse,
  MpesaC2bResponse,
  MpesaConfig,
  MpesaDirectDebitCreateResponse,
  MpesaDirectDebitPaymentResponse,
} from './mpesa.types';

const SESSION_TTL_MS = 55 * 60 * 1000; // 55 min — Vodacom session lifetime is 1h

// Vodacom's platform-level RSA public keys — same for ALL merchants, differ only by environment.
// Source: M-Pesa OpenAPI developer documentation (Generate SessionKey page).
const MPESA_PUBLIC_KEYS = {
  sandbox:
    'MIICIjANBgkqhkiG9w0BAQEFAAOCAg8AMIICCgKCAgEArv9yxA69XQKBo24BaF/D+fvlqmGdYjqLQ5WtNBb5tquqGvAvG3WMFETVUSow/LizQalxj2ElMVrUmzu5mGGkxK08bWEXF7a1DEvtVJs6nppIlFJc2SnrU14AOrIrB28ogm58JjAl5BOQawOXD5dfSk7MaAA82pVHoIqEu0FxA8BOKU+RGTihRU+ptw1j4bsAJYiPbSX6i71gfPvwHPYamM0bfI4CmlsUUR3KvCG24rB6FNPcRBhM3jDuv8ae2kC33w9hEq8qNB55uw51vK7hyXoAa+U7IqP1y6nBdlN25gkxEA8yrsl1678cspeXr+3ciRyqoRgj9RD/ONbJhhxFvt1cLBh+qwK2eqISfBb06eRnNeC71oBokDm3zyCnkOtMDGl7IvnMfZfEPFCfg5QgJVk1msPpRvQxmEsrX9MQRyFVzgy2CWNIb7c+jPapyrNwoUbANlN8adU1m6yOuoX7F49x+OjiG2se0EJ6nafeKUXw/+hiJZvELUYgzKUtMAZVTNZfT8jjb58j8GVtuS+6TM2AutbejaCV84ZK58E2CRJqhmjQibEUO6KPdD7oTlEkFy52Y1uOOBXgYpqMzufNPmfdqqqSM4dU70PO8ogyKGiLAIxCetMjjm6FCMEA3Kc8K0Ig7/XtFm9By6VxTJK1Mg36TlHaZKP6VzVLXMtesJECAwEAAQ==',
  live: '',
};

// INS error code → human-readable reason (sourced from Vodacom OpenAPI docs per operation)
const INS_ERROR_MESSAGES: Record<string, string> = {
  'INS-1':    'Internal M-PESA error — please retry',
  'INS-6':    'Transaction failed — incorrect PIN or customer cancelled',
  'INS-9':    'M-PESA request timed out',
  'INS-10':   'Duplicate transaction — this reference was already processed',
  'INS-13':   'Invalid service provider shortcode',
  'INS-14':   'Invalid reference used',
  'INS-15':   'Invalid amount',
  'INS-17':   'Invalid transaction reference (must be 1–20 alphanumeric chars)',
  'INS-18':   'Invalid M-PESA TransactionID — use the output_TransactionID from the original payment',
  'INS-19':   'Invalid ThirdPartyReference',
  'INS-20':   'Missing required parameters',
  'INS-21':   'Parameter validation failed',
  'INS-23':   'Transaction not found — contact M-PESA support',
  'INS-26':   'Invalid currency',
  'INS-28':   'Invalid ThirdPartyConversationID',
  'INS-30':   'Invalid purchased items description',
  'INS-31':   'Invalid payment items description',
  'INS-32':   'Invalid KYC query type',
  'INS-35':   'Transaction does not belong to this service provider',
  'INS-36':   'Invalid AgreedTC value',
  'INS-39':   'Invalid first payment date',
  'INS-40':   'Invalid frequency',
  'INS-41':   'Invalid start range of days',
  'INS-42':   'Invalid end range of days',
  'INS-43':   'Invalid expiry date',
  'INS-44':   'This transaction type cannot be reversed',
  'INS-45':   'Missing reference',
  'INS-50':   'MSISDN token and MSISDN do not match',
  'INS-51':   'Invalid MandateID',
  'INS-52':   'MandateID does not correspond to the ThirdPartyReference',
  'INS-54':   'Invalid balance amount',
  'INS-55':   'Balance amount is mandatory when QueryBalanceAmount is true',
  'INS-56':   'Invalid MSISDN token',
  'INS-57':   'Either MSISDN or MSISDN token required',
  'INS-58':   'No active mandate found',
  'INS-989':  'Session creation failed',
  'INS-990':  'Customer transaction value limit exceeded',
  'INS-991':  'Customer transaction count limit exceeded',
  'INS-992':  'Multiple limits exceeded',
  'INS-993':  'Organisation transaction count limit exceeded',
  'INS-994':  'Organisation transaction value limit exceeded',
  'INS-995':  'Single transaction API limit exceeded',
  'INS-996':  'API called outside of permitted hours',
  'INS-997':  'API not enabled for this application',
  'INS-998':  'Invalid market',
  'INS-999':  'Invalid Use Case',
  'INS-2006': 'Insufficient M-PESA balance',
  'INS-2051': 'Invalid MSISDN — check the phone number format (266XXXXXXXXX)',
};

// Codes proving the financial request was rejected without moving money. Vodacom returns
// these with HTTP 4xx as well as 2xx. Anything else — INS-1 internal error, INS-9 timeout,
// INS-10 duplicate (the original may have succeeded) or an unknown code — stays unresolved.
const DEFINITIVE_FAILURE_CODES = new Set([
  'INS-5', 'INS-6', 'INS-13', 'INS-15', 'INS-17', 'INS-18', 'INS-19', 'INS-20', 'INS-21',
  'INS-26', 'INS-28', 'INS-30', 'INS-31', 'INS-35', 'INS-50', 'INS-51', 'INS-52', 'INS-56',
  'INS-57', 'INS-58', 'INS-989', 'INS-990', 'INS-991', 'INS-992', 'INS-993', 'INS-994',
  'INS-995', 'INS-996', 'INS-997', 'INS-998', 'INS-999', 'INS-2006', 'INS-2051',
]);

@Injectable()
export class MpesaPaymentProvider implements PaymentProvider {
  readonly rail: PspRail = 'MPESA';
  readonly capabilities: ReadonlySet<TransactionType> = new Set(['C2B', 'B2C', 'B2B', 'DIRECT_DEBIT']);
  private readonly logger = new Logger(MpesaPaymentProvider.name);

  constructor(private readonly sessionCache: PspSessionCacheService) {}

  // ── Helpers ─────────────────────────────────────────────────────────────────

  private parseConfig(raw: Record<string, unknown>): MpesaConfig {
    return raw as unknown as MpesaConfig;
  }

  private getPublicKey(baseUrl: string): string {
    const isSandbox = baseUrl.includes('/sandbox/');
    const key = isSandbox ? MPESA_PUBLIC_KEYS.sandbox : MPESA_PUBLIC_KEYS.live;
    if (!key) throw new Error('M-PESA live public key not configured — contact platform admin');
    return key;
  }

  // Vodacom OpenAPI requires RSA-PKCS1v1.5 encryption of BOTH the API key (for getSession)
  // AND the session key (for every subsequent call). Both use the same Vodacom platform public key.
  private encryptKey(key: string, rsaPublicKey: string): string {
    const trimmed = rsaPublicKey.trim();
    let keyObject: ReturnType<typeof createPublicKey>;
    if (trimmed.startsWith('-----')) {
      keyObject = createPublicKey({ key: trimmed, format: 'pem' });
    } else {
      const der = Buffer.from(trimmed, 'base64');
      try {
        keyObject = createPublicKey({ key: der, format: 'der', type: 'spki' });
      } catch {
        keyObject = createPublicKey({ key: der, format: 'der', type: 'pkcs1' });
      }
    }
    return publicEncrypt({ key: keyObject, padding: constants.RSA_PKCS1_PADDING }, Buffer.from(key, 'utf8')).toString('base64');
  }

  // Generate a UETR (Unique End-to-end Transaction Reference) for input_ThirdPartyConversationID.
  // Vodacom spec: ^[0-9a-zA-Z \w+]{1,40}$ — alphanumeric, no hyphens, max 40 chars.
  // For payment flows we derive from paymentId (stable across retries of the same payment).
  // For all other operations we generate fresh per call via randomUUID.
  private uetr(id?: string): string {
    return (id ?? randomUUID()).replace(/-/g, '');
  }

  // input_TransactionReference: appears on the customer's M-PESA statement / receipt.
  // Spec: ^[0-9a-zA-Z \w+]{1,20}$ — use sourceReference (invoice/bill/order ID) when provided
  // by the originating system; fall back to short internal ref if not.
  private txRef(merchantReference: string): string {
    return merchantReference.replace(/[^0-9a-zA-Z]/g, '').slice(0, 20).toUpperCase();
  }

  // Normalize MSISDN to digits-only format required by Vodacom (^[0-9]{12,14}$).
  // Lesotho: local 8-digit → prefix 266. Handles test numbers (e.g. 000000000001) unchanged.
  private normalizeMsisdn(raw: string): string {
    let digits = raw.replace(/\D/g, '');
    if (digits.length === 8) digits = `266${digits}`;
    if (digits.length === 9 && !digits.startsWith('266')) digits = `266${digits}`;
    return digits;
  }

  // Sanitize description to M-PESA regex: ^[0-9a-zA-Z \w+]{1,256}$
  private sanitizeDesc(raw: string): string {
    return raw.replace(/[^\w ]/g, '').slice(0, 256) || 'Payment';
  }

  private resolveErrorMessage(code: string, desc?: string): string {
    return INS_ERROR_MESSAGES[code] ?? desc ?? `M-PESA error ${code}`;
  }

  // Shared interpretation of a financial response body (C2B, B2C, B2B, Direct Debit, reversal).
  private interpretFinancial(body: MpesaC2bResponse | undefined, pspReference: string | null): PaymentExecutionResult {
    const code = body?.output_ResponseCode ?? '';
    if (code === 'INS-0') {
      return { status: body?.output_TransactionID ? 'SUCCESS' : 'PENDING', pspReference, failureReason: null, rawResponse: body };
    }
    if (DEFINITIVE_FAILURE_CODES.has(code)) {
      return { status: 'FAILED', pspReference, failureReason: this.resolveErrorMessage(code, body?.output_ResponseDesc), rawResponse: body };
    }
    return { ...uncertainOutcome(pspReference), rawResponse: body ?? null };
  }

  // An HTTP error with an M-PESA response body is still a provider answer; without one it is unknown.
  private interpretHttpError(err: { response?: { data?: unknown; status?: number } }): PaymentExecutionResult {
    const body = err?.response?.data as MpesaC2bResponse | undefined;
    if (!body || typeof body !== 'object' || !body.output_ResponseCode) return uncertainOutcome();
    return this.interpretFinancial(body, body.output_TransactionID ?? body.output_ConversationID ?? null);
  }

  // HTTP 401 means a rejected session only when it carries no transaction outcome. Vodacom also
  // answers INS-6 "Transaction Failed" (wrong PIN / cancelled) with 401: retrying that would push a
  // second USSD prompt to the customer, so it is treated as the provider's answer.
  private isSessionRejection(err: { response?: { data?: unknown; status?: number } }): boolean {
    if (err?.response?.status !== 401) return false;
    const body = err.response.data as MpesaC2bResponse | undefined;
    const code = body && typeof body === 'object' ? body.output_ResponseCode : undefined;
    return !code || code === 'INS-989';
  }

  // Reason for a failed non-financial call: Vodacom's result code when the body carries one,
  // otherwise a generic message (never the bare "Request failed with status code N").
  private describeHttpError(err: { response?: { data?: unknown; status?: number } }, fallback: string): string {
    const body = err?.response?.data as MpesaC2bResponse | undefined;
    const code = body && typeof body === 'object' ? body.output_ResponseCode : undefined;
    if (code) return this.resolveErrorMessage(code, body?.output_ResponseDesc);
    return err?.response?.status ? `${fallback} (M-PESA HTTP ${err.response.status})` : `${fallback} (M-PESA unreachable)`;
  }

  // ── Session management ────────────────────────────────────────────────────────

  private async authenticate(config: MpesaConfig): Promise<{ token: string; expiresAt: Date }> {
    const publicKey = this.getPublicKey(config.baseUrl);
    const encryptedKey = this.encryptKey(config.apiKey, publicKey);

    const response = await axios.get<MpesaAuthResponse>(
      `${config.baseUrl}/getSession/`,
      {
        headers: {
          'Authorization': `Bearer ${encryptedKey}`,
          'Content-Type': 'application/json',
          'Origin': config.callbackBaseUrl,
        },
        timeout: 30_000,
      },
    );

    const sessionId = response.data?.output_SessionID;
    if (!sessionId) {
      throw new Error(`M-PESA getSession failed: ${response.data?.output_ResponseDesc ?? 'no session ID returned'}`);
    }

    return { token: sessionId, expiresAt: new Date(Date.now() + SESSION_TTL_MS) };
  }

  private async getEncryptedSessionKey(config: MpesaConfig, merchantId: string, isRetry = false): Promise<string> {
    if (isRetry) await this.sessionCache.invalidate(merchantId, 'MPESA');

    const isFreshSession = !(await this.sessionCache.hasValid(merchantId, 'MPESA'));
    const rawSessionKey = await this.sessionCache.getToken(merchantId, 'MPESA', () => this.authenticate(config));

    // Vodacom docs: "SessionID can take up to 30 seconds to become 'live' in the system"
    if (isFreshSession) {
      this.logger.log(`Fresh M-PESA session obtained for merchant ${merchantId} — waiting 5s for activation`);
      await new Promise(resolve => setTimeout(resolve, 5_000));
    }

    const publicKey = this.getPublicKey(config.baseUrl);
    return this.encryptKey(rawSessionKey, publicKey);
  }

  // ── execute() — routes to C2B / B2C / B2B / Direct Debit ────────────────────

  async execute(params: ExecuteParams): Promise<PaymentExecutionResult> {
    const config = this.parseConfig(params.pspConfig);
    const convId = this.uetr(params.paymentId);
    const ref    = this.txRef(params.merchantReference);

    if (params.direction === 'CREDIT') {
      const desc = this.sanitizeDesc(
        (params.payee['description'] as string | undefined) ?? (params.payer['name'] as string | undefined) ?? 'Payment',
      );
      const shortCode = params.payee['shortCode'] as string | undefined;
      if (shortCode) {
        return this.doB2B(config, params, shortCode, convId, ref, desc, false);
      }
      const recipientPhone = (params.payee['phone'] ?? params.payee['mobileNumber']) as string | undefined;
      if (!recipientPhone) {
        return { status: 'FAILED', pspReference: null, failureReason: 'M-PESA CREDIT requires either payee.shortCode (B2B) or payee.phone (B2C)', rawResponse: null };
      }
      return this.doB2C(config, params, this.normalizeMsisdn(recipientPhone), convId, ref, desc, false);
    }

    if (params.storedToken?.mandateId) {
      return this.doDirectDebitPayment(config, params, convId, false);
    }

    const payerPhone = (params.payer['phone'] ?? params.payer['mobileNumber']) as string | undefined;
    if (!payerPhone) {
      return { status: 'FAILED', pspReference: null, failureReason: 'payer.phone required for M-PESA C2B', rawResponse: null };
    }
    const desc = this.sanitizeDesc(
      (params.payer['description'] as string | undefined) ?? (params.payee['name'] as string | undefined) ?? 'Payment',
    );
    return this.doC2B(config, params, this.normalizeMsisdn(payerPhone), convId, ref, desc, false);
  }

  // ── C2B — USSD push to customer ──────────────────────────────────────────────

  private async doC2B(
    config: MpesaConfig,
    params: ExecuteParams,
    msisdn: string,
    convId: string,
    ref: string,
    description: string,
    isRetry: boolean,
  ): Promise<PaymentExecutionResult> {
    let sessionKey: string;
    try {
      sessionKey = await this.getEncryptedSessionKey(config, params.merchantId, isRetry);
    } catch (err: unknown) {
      return { status: 'FAILED', pspReference: null, failureReason: (err as Error).message, rawResponse: null };
    }

    try {
      const response = await axios.post<MpesaC2bResponse>(
        `${config.baseUrl}/c2bPayment/singleStage/`,
        {
          input_Amount:                    (params.amountMinor / 100).toFixed(2),
          input_Country:                   'LES',
          input_Currency:                  params.currency,
          input_CustomerMSISDN:            msisdn,
          input_ServiceProviderCode:       config.shortCode,
          input_ThirdPartyConversationID:  convId,
          input_TransactionReference:      ref,
          input_PurchasedItemsDesc:        description,
        },
        {
          headers: { 'Authorization': `Bearer ${sessionKey}`, 'Content-Type': 'application/json', 'Origin': config.callbackBaseUrl },
          timeout: 120_000,
        },
      );

      const body = response.data;
      return this.interpretFinancial(body, body?.output_TransactionID ?? body?.output_ConversationID ?? null);
    } catch (err: unknown) {
      const e = err as { response?: { data?: unknown; status?: number }; message?: string };
      if (this.isSessionRejection(e) && !isRetry) {
        this.logger.warn(`M-PESA C2B 401 paymentId=${params.paymentId} — session warming up, retrying in 10s`);
        await new Promise(r => setTimeout(r, 10_000));
        return this.doC2B(config, params, msisdn, convId, ref, description, true);
      }
      this.logger.error(`M-PESA C2B failed paymentId=${params.paymentId}`, e?.message);
      return this.interpretHttpError(e);
    }
  }

  // ── B2C — disburse to customer phone wallet ───────────────────────────────────

  private async doB2C(
    config: MpesaConfig,
    params: ExecuteParams,
    msisdn: string,
    convId: string,
    ref: string,
    description: string,
    isRetry: boolean,
  ): Promise<PaymentExecutionResult> {
    let sessionKey: string;
    try {
      sessionKey = await this.getEncryptedSessionKey(config, params.merchantId, isRetry);
    } catch (err: unknown) {
      return { status: 'FAILED', pspReference: null, failureReason: (err as Error).message, rawResponse: null };
    }

    try {
      const response = await axios.post<MpesaB2cResponse>(
        `${config.baseUrl}/b2cPayment/`,
        {
          input_Amount:                    (params.amountMinor / 100).toFixed(2),
          input_Country:                   'LES',
          input_Currency:                  params.currency,
          input_CustomerMSISDN:            msisdn,
          input_ServiceProviderCode:       config.shortCode,
          input_ThirdPartyConversationID:  convId,
          input_TransactionReference:      ref,
          input_PaymentItemsDesc:          description,
        },
        {
          headers: { 'Authorization': `Bearer ${sessionKey}`, 'Content-Type': 'application/json', 'Origin': config.callbackBaseUrl },
          timeout: 120_000,
        },
      );

      const body = response.data;
      return this.interpretFinancial(body, body?.output_TransactionID ?? body?.output_ConversationID ?? null);
    } catch (err: unknown) {
      const e = err as { response?: { data?: unknown; status?: number }; message?: string };
      if (this.isSessionRejection(e) && !isRetry) {
        this.logger.warn(`M-PESA B2C 401 paymentId=${params.paymentId} — retrying`);
        await new Promise(r => setTimeout(r, 10_000));
        return this.doB2C(config, params, msisdn, convId, ref, description, true);
      }
      this.logger.error(`M-PESA B2C failed paymentId=${params.paymentId}`, e?.message);
      return this.interpretHttpError(e);
    }
  }

  // ── B2B — pay a business shortcode ───────────────────────────────────────────

  private async doB2B(
    config: MpesaConfig,
    params: ExecuteParams,
    receiverShortCode: string,
    convId: string,
    ref: string,
    description: string,
    isRetry: boolean,
  ): Promise<PaymentExecutionResult> {
    let sessionKey: string;
    try {
      sessionKey = await this.getEncryptedSessionKey(config, params.merchantId, isRetry);
    } catch (err: unknown) {
      return { status: 'FAILED', pspReference: null, failureReason: (err as Error).message, rawResponse: null };
    }

    try {
      const response = await axios.post<MpesaB2bResponse>(
        `${config.baseUrl}/b2bPayment/`,
        {
          input_Amount:                    (params.amountMinor / 100).toFixed(2),
          input_Country:                   'LES',
          input_Currency:                  params.currency,
          input_PrimaryPartyCode:          config.shortCode,
          input_ReceiverPartyCode:         receiverShortCode,
          input_ThirdPartyConversationID:  convId,
          input_TransactionReference:      ref,
          input_PurchasedItemsDesc:        description,
        },
        {
          headers: { 'Authorization': `Bearer ${sessionKey}`, 'Content-Type': 'application/json', 'Origin': config.callbackBaseUrl },
          timeout: 120_000,
        },
      );

      const body = response.data;
      return this.interpretFinancial(body, body?.output_TransactionID ?? body?.output_ConversationID ?? null);
    } catch (err: unknown) {
      const e = err as { response?: { data?: unknown; status?: number }; message?: string };
      if (this.isSessionRejection(e) && !isRetry) {
        this.logger.warn(`M-PESA B2B 401 paymentId=${params.paymentId} — retrying`);
        await new Promise(r => setTimeout(r, 10_000));
        return this.doB2B(config, params, receiverShortCode, convId, ref, description, true);
      }
      this.logger.error(`M-PESA B2B failed paymentId=${params.paymentId}`, e?.message);
      return this.interpretHttpError(e);
    }
  }

  // ── Direct Debit payment — silent mandate-based charge ───────────────────────

  private async doDirectDebitPayment(
    config: MpesaConfig,
    params: ExecuteParams,
    convId: string,
    isRetry: boolean,
  ): Promise<PaymentExecutionResult> {
    const { mandateId, msisdnToken, mandateReference, mobileNumber } = params.storedToken!;

    if (!mandateReference) {
      return { status: 'FAILED', pspReference: null, failureReason: 'storedToken.mandateReference required for Direct Debit payment', rawResponse: null };
    }

    let sessionKey: string;
    try {
      sessionKey = await this.getEncryptedSessionKey(config, params.merchantId, isRetry);
    } catch (err: unknown) {
      return { status: 'FAILED', pspReference: null, failureReason: (err as Error).message, rawResponse: null };
    }

    const body: Record<string, string> = {
      input_Amount:                    (params.amountMinor / 100).toFixed(2),
      input_Country:                   'LES',
      input_Currency:                  params.currency,
      input_ServiceProviderCode:       config.shortCode,
      input_ThirdPartyReference:       mandateReference,
      input_ThirdPartyConversationID:  convId,
    };
    // Docs: use CustomerMSISDN as primary identifier; fall back to MsisdnToken if no phone stored
    if (mobileNumber) {
      body['input_CustomerMSISDN'] = this.normalizeMsisdn(mobileNumber);
    } else if (msisdnToken) {
      body['input_MsisdnToken'] = msisdnToken;
    }
    if (mandateId) body['input_MandateID'] = mandateId;

    try {
      const response = await axios.post<MpesaDirectDebitPaymentResponse>(
        `${config.baseUrl}/directDebitPayment/`,
        body,
        {
          headers: { 'Authorization': `Bearer ${sessionKey}`, 'Content-Type': 'application/json', 'Origin': config.callbackBaseUrl },
          timeout: 60_000,
        },
      );

      const data = response.data;
      return this.interpretFinancial(data, data?.output_TransactionID ?? data?.output_ConversationID ?? null);
    } catch (err: unknown) {
      const e = err as { response?: { data?: unknown; status?: number }; message?: string };
      if (this.isSessionRejection(e) && !isRetry) {
        this.logger.warn(`Direct Debit payment 401 paymentId=${params.paymentId} — retrying`);
        await new Promise(r => setTimeout(r, 10_000));
        return this.doDirectDebitPayment(config, params, convId, true);
      }
      this.logger.error(`Direct Debit payment failed paymentId=${params.paymentId}`, e?.message);
      return this.interpretHttpError(e);
    }
  }

  // ── Mandate management ────────────────────────────────────────────────────────

  async createMandate(params: CreateMandateParams): Promise<CreateMandateResult> {
    const config = this.parseConfig(params.pspConfig);
    const msisdn = this.normalizeMsisdn(params.customerPhone);
    const convId  = this.uetr();

    let sessionKey: string;
    try {
      sessionKey = await this.getEncryptedSessionKey(config, params.merchantId);
    } catch (err: unknown) {
      return { success: false, failureReason: (err as Error).message, rawResponse: null };
    }

    const body: Record<string, string> = {
      input_CustomerMSISDN:            msisdn,
      input_Country:                   'LES',
      input_ServiceProviderCode:       config.shortCode,
      input_ThirdPartyReference:       params.thirdPartyReference,
      input_ThirdPartyConversationID:  convId,
      input_AgreedTC:                  params.agreedTC ? '1' : '0',
    };
    if (params.frequency)        body['input_Frequency']         = params.frequency;
    if (params.firstPaymentDate) body['input_FirstPaymentDate']  = params.firstPaymentDate;
    if (params.startRangeOfDays) body['input_StartRangeOfDays']  = params.startRangeOfDays;
    if (params.endRangeOfDays)   body['input_EndRangeOfDays']    = params.endRangeOfDays;
    if (params.expiryDate)       body['input_ExpiryDate']        = params.expiryDate;

    try {
      const response = await axios.post<MpesaDirectDebitCreateResponse>(
        `${config.baseUrl}/directDebitCreation/`,
        body,
        {
          headers: { 'Authorization': `Bearer ${sessionKey}`, 'Content-Type': 'application/json', 'Origin': config.callbackBaseUrl },
          timeout: 120_000,
        },
      );

      const data = response.data;
      const code = data?.output_ResponseCode ?? '';

      if (code === 'INS-0') {
        return {
          success: true,
          mandateId: data?.output_MandateID,
          msisdnToken: data?.output_MsisdnToken,
          transactionReference: data?.output_TransactionReference,
          rawResponse: data,
        };
      }
      return { success: false, failureReason: this.resolveErrorMessage(code, data?.output_ResponseDesc), rawResponse: data };
    } catch (err: unknown) {
      const e = err as { response?: { data?: unknown; status?: number }; message?: string };
      this.logger.error(`Direct Debit creation failed merchantId=${params.merchantId}`, e?.message);
      return { success: false, failureReason: this.describeHttpError(e, 'Direct Debit creation failed'), rawResponse: e?.response?.data ?? null };
    }
  }

  async queryDirectDebit(params: QueryDirectDebitParams): Promise<QueryDirectDebitResult> {
    const config = this.parseConfig(params.pspConfig);
    const convId  = this.uetr();

    let sessionKey: string;
    try {
      sessionKey = await this.getEncryptedSessionKey(config, params.merchantId);
    } catch (err: unknown) {
      return { found: false, failureReason: (err as Error).message };
    }

    try {
      const queryParams: Record<string, string> = {
        input_QueryBalanceAmount:       params.checkBalance ? 'True' : 'False',
        input_Country:                  'LES',
        input_Currency:                 params.currency,
        input_MsisdnToken:              params.msisdnToken,
        input_ServiceProviderCode:      config.shortCode,
        input_ThirdPartyConversationID: convId,
        input_ThirdPartyReference:      params.mandateReference,
      };
      if (params.checkBalance && params.balanceAmount !== undefined) {
        queryParams['input_BalanceAmount'] = String(params.balanceAmount);
      }
      if (params.mandateId) {
        queryParams['input_MandateID'] = params.mandateId;
      }
      if (params.customerMsisdn) {
        queryParams['input_CustomerMSISDN'] = this.normalizeMsisdn(params.customerMsisdn);
      }

      const response = await axios.get<{
        output_ResponseCode?: string;
        output_ResponseDesc?: string;
        output_MandateStatus?: string;
        output_AccountStatus?: string;
        output_SufficientBalance?: string;
        output_FirstPaymentDate?: string;
        output_Frequency?: string;
        output_PaymentDayFrom?: string;
        output_PaymentDayTo?: string;
        output_ExpiryDate?: string;
      }>(
        `${config.baseUrl}/queryDirectDebit/`,
        { params: queryParams, headers: { 'Authorization': `Bearer ${sessionKey}`, 'Content-Type': 'application/json', 'Origin': config.callbackBaseUrl }, timeout: 30_000 },
      );

      const data = response.data;
      const code = data?.output_ResponseCode ?? '';

      if (code === 'INS-0') {
        return {
          found: true,
          mandateStatus:     data?.output_MandateStatus,
          accountStatus:     data?.output_AccountStatus,
          sufficientBalance: data?.output_SufficientBalance?.toLowerCase() === 'true',
          firstPaymentDate:  data?.output_FirstPaymentDate,
          frequency:         data?.output_Frequency,
          paymentDayFrom:    data?.output_PaymentDayFrom,
          paymentDayTo:      data?.output_PaymentDayTo,
          expiryDate:        data?.output_ExpiryDate,
        };
      }
      return { found: false, failureReason: this.resolveErrorMessage(code, data?.output_ResponseDesc) };
    } catch (err: unknown) {
      const e = err as { response?: { data?: unknown; status?: number }; message?: string };
      this.logger.error(`queryDirectDebit failed HTTP=${e?.response?.status} body=${JSON.stringify(e?.response?.data)} msg=${e?.message}`);
      return { found: false, failureReason: this.describeHttpError(e, 'Direct debit query failed') };
    }
  }

  async cancelDirectDebit(params: CancelDirectDebitParams): Promise<CancelDirectDebitResult> {
    const config = this.parseConfig(params.pspConfig);
    const convId  = this.uetr();

    let sessionKey: string;
    try {
      sessionKey = await this.getEncryptedSessionKey(config, params.merchantId);
    } catch (err: unknown) {
      return { success: false, failureReason: (err as Error).message };
    }

    try {
      const cancelBody: Record<string, string> = {
        input_Country:                   'LES',
        input_ServiceProviderCode:       config.shortCode,
        input_ThirdPartyReference:       params.mandateReference,
        input_ThirdPartyConversationID:  convId,
        input_MandateID:                 params.mandateId,
      };
      // Docs: either CustomerMSISDN or MsisdnToken must be supplied; sample uses CustomerMSISDN
      if (params.customerMsisdn) {
        cancelBody['input_CustomerMSISDN'] = this.normalizeMsisdn(params.customerMsisdn);
      } else {
        cancelBody['input_MsisdnToken'] = params.msisdnToken;
      }

      const response = await axios.put<{ output_ResponseCode?: string; output_ResponseDesc?: string }>(
        `${config.baseUrl}/directDebitCancel/`,
        cancelBody,
        {
          headers: { 'Authorization': `Bearer ${sessionKey}`, 'Content-Type': 'application/json', 'Origin': config.callbackBaseUrl },
          timeout: 30_000,
        },
      );

      const code = response.data?.output_ResponseCode ?? '';
      if (code === 'INS-0') return { success: true };
      return { success: false, failureReason: this.resolveErrorMessage(code, response.data?.output_ResponseDesc) };
    } catch (err: unknown) {
      const e = err as { response?: { data?: { output_ResponseCode?: string; output_ResponseDesc?: string }; status?: number }; message?: string };
      const code = e?.response?.data?.output_ResponseCode ?? '';
      this.logger.error(`cancelDirectDebit HTTP=${e?.response?.status} body=${JSON.stringify(e?.response?.data)} msg=${e?.message}`);
      // INS-6: mandate already doesn't exist on Vodacom's side — treat as already cancelled
      if (code === 'INS-6') return { success: true };
      return { success: false, failureReason: this.describeHttpError(e, 'Direct debit cancel failed') };
    }
  }

  // ── Beneficiary name lookup ───────────────────────────────────────────────────

  async queryBeneficiary(params: QueryBeneficiaryParams): Promise<QueryBeneficiaryResult> {
    const config = this.parseConfig(params.pspConfig);
    const msisdn  = this.normalizeMsisdn(params.customerPhone);
    const convId  = this.uetr();

    let sessionKey: string;
    try {
      sessionKey = await this.getEncryptedSessionKey(config, params.merchantId);
    } catch (err: unknown) {
      return { found: false, failureReason: (err as Error).message };
    }

    try {
      const response = await axios.get<{
        output_ResponseCode?: string;
        output_ResponseDesc?: string;
        output_CustomerFirstName?: string;
        output_CustomerLastName?: string;
      }>(
        `${config.baseUrl}/queryBeneficiaryName/`,
        {
          params: {
            input_CustomerMSISDN:           msisdn,
            input_Country:                  'LES',
            input_ServiceProviderCode:      config.shortCode,
            input_ThirdPartyConversationID: convId,
            input_KYCQueryType:             'Name',
          },
          headers: { 'Authorization': `Bearer ${sessionKey}`, 'Content-Type': 'application/json', 'Origin': config.callbackBaseUrl },
          timeout: 30_000,
        },
      );

      const data = response.data;
      const code = data?.output_ResponseCode ?? '';

      if (code === 'INS-0') {
        return { found: true, firstName: data?.output_CustomerFirstName, lastName: data?.output_CustomerLastName };
      }
      return { found: false, failureReason: this.resolveErrorMessage(code, data?.output_ResponseDesc) };
    } catch (err: unknown) {
      const e = err as { response?: { data?: unknown; status?: number }; message?: string };
      return { found: false, failureReason: this.describeHttpError(e, 'Beneficiary query failed') };
    }
  }

  // ── Transaction status (used by payment poller) ───────────────────────────────

  async getStatus(params: GetStatusParams): Promise<PaymentExecutionResult> {
    if (!params.pspReference) {
      return { status: 'PENDING', pspReference: null, failureReason: null, rawResponse: null };
    }

    const config  = this.parseConfig(params.pspConfig);
    const convId  = this.uetr(params.paymentId);

    let sessionKey: string;
    try {
      sessionKey = await this.getEncryptedSessionKey(config, params.merchantId);
    } catch (err: unknown) {
      const msg = (err as Error).message;
      this.logger.warn(`getStatus session error paymentId=${params.paymentId}: ${msg}`);
      return { status: 'PENDING', pspReference: params.pspReference, failureReason: null, rawResponse: null };
    }

    try {
      const response = await axios.get<{
        output_ResponseCode?: string;
        output_ResponseDesc?: string;
        output_ResponseTransactionStatus?: string;
        output_ConversationID?: string;
        output_OriginalTransactionID?: string;
        output_Reversed?: string;
      }>(
        `${config.baseUrl}/queryTransactionStatus/`,
        {
          params: {
            input_QueryReference:           params.pspReference,
            input_Country:                  'LES',
            input_ServiceProviderCode:      config.shortCode,
            input_ThirdPartyConversationID: convId,
          },
          headers: { 'Authorization': `Bearer ${sessionKey}`, 'Content-Type': 'application/json', 'Origin': config.callbackBaseUrl },
          timeout: 30_000,
        },
      );

      const data = response.data;
      const code = data?.output_ResponseCode ?? '';

      if (code !== 'INS-0') {
        this.logger.warn(`getStatus non-zero response paymentId=${params.paymentId} code=${code}`);
        return { status: 'PENDING', pspReference: params.pspReference, failureReason: null, rawResponse: data };
      }

      const txStatus   = (data?.output_ResponseTransactionStatus ?? '').toLowerCase();
      const isReversed = data?.output_Reversed?.toLowerCase() === 'true';
      const resolvedId = data?.output_OriginalTransactionID ?? params.pspReference;

      if (isReversed) {
        return { status: 'FAILED', pspReference: resolvedId, failureReason: 'Transaction reversed', rawResponse: data };
      }
      if (txStatus === 'completed') {
        return { status: 'SUCCESS', pspReference: resolvedId, failureReason: null, rawResponse: data };
      }
      if (['failed', 'rejected', 'cancelled'].includes(txStatus)) {
        return { status: 'FAILED', pspReference: resolvedId, failureReason: data?.output_ResponseDesc ?? `M-PESA transaction ${txStatus}`, rawResponse: data };
      }

      return { status: 'PENDING', pspReference: resolvedId, failureReason: null, rawResponse: data };
    } catch (err: unknown) {
      const e = err as { response?: { data?: unknown; status?: number }; message?: string };
      this.logger.warn(`getStatus request failed paymentId=${params.paymentId}`, e?.message);
      return { status: 'PENDING', pspReference: params.pspReference, failureReason: null, rawResponse: e?.response?.data ?? null };
    }
  }

  // ── Reversal ──────────────────────────────────────────────────────────────────

  async refund(params: RefundParams): Promise<PaymentExecutionResult> {
    if (!params.originalPspReference) {
      return {
        status: 'FAILED',
        pspReference: null,
        failureReason: 'Cannot reverse M-PESA payment — original TransactionID not available',
        rawResponse: null,
      };
    }
    const config = this.parseConfig(params.pspConfig);
    return this.doReversal(config, params.merchantId, params, false);
  }

  private async doReversal(
    config: MpesaConfig,
    merchantId: string,
    params: RefundParams,
    isRetry: boolean,
  ): Promise<PaymentExecutionResult> {
    let sessionKey: string;
    try {
      sessionKey = await this.getEncryptedSessionKey(config, merchantId, isRetry);
    } catch (err: unknown) {
      return { status: 'FAILED', pspReference: null, failureReason: (err as Error).message, rawResponse: null };
    }

    const convId = this.uetr(params.paymentId);

    const body: Record<string, string> = {
      input_Country:                   'LES',
      input_TransactionID:             params.originalPspReference,
      input_ServiceProviderCode:       config.shortCode,
      input_ThirdPartyConversationID:  convId,
    };
    if (params.amountMinor) {
      body['input_ReversalAmount'] = (params.amountMinor / 100).toFixed(2);
    }

    try {
      const response = await axios.put<MpesaC2bResponse>(
        `${config.baseUrl}/reversal/`,
        body,
        {
          headers: { 'Authorization': `Bearer ${sessionKey}`, 'Content-Type': 'application/json', 'Origin': config.callbackBaseUrl },
          timeout: 120_000,
        },
      );

      const data = response.data;
      return this.interpretFinancial(data, data?.output_ConversationID ?? data?.output_TransactionID ?? null);
    } catch (err: unknown) {
      const e = err as { response?: { data?: unknown; status?: number }; message?: string };
      if (this.isSessionRejection(e) && !isRetry) {
        this.logger.warn(`M-PESA Reversal 401 paymentId=${params.paymentId} — retrying`);
        await new Promise(r => setTimeout(r, 10_000));
        return this.doReversal(config, merchantId, params, true);
      }
      this.logger.error(`M-PESA Reversal failed paymentId=${params.paymentId}`, e?.message);
      return this.interpretHttpError(e);
    }
  }
}
