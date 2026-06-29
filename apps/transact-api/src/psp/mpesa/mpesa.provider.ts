import { Injectable, Logger } from '@nestjs/common';
import { publicEncrypt, constants, createPublicKey } from 'node:crypto';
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
} from '../payment-provider.interface';
import type { MpesaAuthResponse, MpesaB2bResponse, MpesaB2cResponse, MpesaC2bResponse, MpesaConfig, MpesaDirectDebitCreateResponse, MpesaDirectDebitPaymentResponse } from './mpesa.types';

const SESSION_TTL_MS = 55 * 60 * 1000; // 55min — Vodacom session lifetime is 1h

// Vodacom's platform-level RSA public keys — same for ALL merchants, differ only by environment.
// Source: M-Pesa OpenAPI developer documentation (Generate SessionKey page).
const MPESA_PUBLIC_KEYS = {
  sandbox:
    'MIICIjANBgkqhkiG9w0BAQEFAAOCAg8AMIICCgKCAgEArv9yxA69XQKBo24BaF/D+fvlqmGdYjqLQ5WtNBb5tquqGvAvG3WMFETVUSow/LizQalxj2ElMVrUmzu5mGGkxK08bWEXF7a1DEvtVJs6nppIlFJc2SnrU14AOrIrB28ogm58JjAl5BOQawOXD5dfSk7MaAA82pVHoIqEu0FxA8BOKU+RGTihRU+ptw1j4bsAJYiPbSX6i71gfPvwHPYamM0bfI4CmlsUUR3KvCG24rB6FNPcRBhM3jDuv8ae2kC33w9hEq8qNB55uw51vK7hyXoAa+U7IqP1y6nBdlN25gkxEA8yrsl1678cspeXr+3ciRyqoRgj9RD/ONbJhhxFvt1cLBh+qwK2eqISfBb06eRnNeC71oBokDm3zyCnkOtMDGl7IvnMfZfEPFCfg5QgJVk1msPpRvQxmEsrX9MQRyFVzgy2CWNIb7c+jPapyrNwoUbANlN8adU1m6yOuoX7F49x+OjiG2se0EJ6nafeKUXw/+hiJZvELUYgzKUtMAZVTNZfT8jjb58j8GVtuS+6TM2AutbejaCV84ZK58E2CRJqhmjQibEUO6KPdD7oTlEkFy52Y1uOOBXgYpqMzufNPmfdqqqSM4dU70PO8ogyKGiLAIxCetMjjm6FCMEA3Kc8K0Ig7/XtFm9By6VxTJK1Mg36TlHaZKP6VzVLXMtesJECAwEAAQ==',
  // Live key will be added when moving to production — obtain from the OpenAPI live portal
  live: '',
};

// INS error code → human-readable reason mapping (from C2B Single Stage docs)
const INS_ERROR_MESSAGES: Record<string, string> = {
  'INS-1':    'Internal M-PESA error — please retry',
  'INS-6':    'Transaction failed — incorrect PIN or customer cancelled',
  'INS-9':    'M-PESA request timed out',
  'INS-10':   'Duplicate transaction — this reference was already processed',
  'INS-13':   'Invalid service provider shortcode',
  'INS-15':   'Invalid amount',
  'INS-17':   'Invalid transaction reference (must be 1–20 alphanumeric chars)',
  'INS-20':   'Missing required parameters',
  'INS-21':   'Parameter validation failed',
  'INS-26':   'Invalid currency',
  'INS-28':   'Invalid ThirdPartyConversationID',
  'INS-18':   'Invalid M-PESA TransactionID — use the output_TransactionID from the original payment',
  'INS-23':   'Transaction not found — contact M-PESA support',
  'INS-30':   'Invalid purchased items description',
  'INS-31':   'Invalid payment items description',
  'INS-35':   'Transaction does not belong to this service provider',
  'INS-36':   'Invalid AgreedTC value',
  'INS-39':   'Invalid first payment date',
  'INS-40':   'Invalid frequency',
  'INS-41':   'Invalid start range of days',
  'INS-42':   'Invalid end range of days',
  'INS-43':   'Invalid expiry date',
  'INS-32':   'Invalid KYC query type',
  'INS-50':   'MSISDN token and MSISDN do not match',
  'INS-51':   'Invalid MandateID',
  'INS-52':   'MandateID does not correspond to the ThirdPartyReference',
  'INS-54':   'Invalid balance amount',
  'INS-55':   'Balance amount is mandatory when QueryBalanceAmount is true',
  'INS-56':   'Invalid MSISDN token',
  'INS-57':   'Either MSISDN or MSISDN token required',
  'INS-58':   'No active mandate found',
  'INS-19':   'Invalid ThirdPartyReference',
  'INS-30':   'Invalid purchased items description',
  'INS-990':  'Customer transaction value limit breached',
  'INS-991':  'Customer transaction count limit breached',
  'INS-992':  'Multiple limits breached',
  'INS-993':  'Organisation transaction count limit breached',
  'INS-994':  'Organisation transaction value limit breached',
  'INS-995':  'API single transaction limit breached',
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
  'INS-2006': 'Insufficient M-PESA balance',
  'INS-2051': 'Invalid MSISDN — check the phone number format (266XXXXXXXXX)',
};

@Injectable()
export class MpesaPaymentProvider implements PaymentProvider {
  readonly rail: PspRail = 'MPESA';
  readonly capabilities: ReadonlySet<TransactionType> = new Set(['C2B', 'B2C', 'B2B', 'DIRECT_DEBIT']);
  private readonly logger = new Logger(MpesaPaymentProvider.name);

  constructor(private readonly sessionCache: PspSessionCacheService) {}

  private parseConfig(raw: Record<string, unknown>): MpesaConfig {
    return raw as unknown as MpesaConfig;
  }

  private getPublicKey(baseUrl: string): string {
    const isSandbox = baseUrl.includes('/sandbox/');
    const key = isSandbox ? MPESA_PUBLIC_KEYS.sandbox : MPESA_PUBLIC_KEYS.live;
    if (!key) throw new Error('M-PESA live public key not configured — contact platform admin');
    return key;
  }

  // Vodacom OpenAPI requires RSA-PKCS1v1.5 encryption of BOTH the API key (for
  // getSession) AND the session key (for subsequent calls like C2B).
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

    return publicEncrypt(
      { key: keyObject, padding: constants.RSA_PKCS1_PADDING },
      Buffer.from(key, 'utf8'),
    ).toString('base64');
  }

  // Normalize MSISDN to digits-only 12-digit format required by Vodacom (^[0-9]{12,14}$).
  // Lesotho: strip + prefix → 26658XXXXXX (12 digits).
  private normalizeMsisdn(raw: string): string {
    let digits = raw.replace(/\D/g, ''); // strip all non-digits
    // If local 8-digit number (e.g. 58000000), prepend Lesotho country code
    if (digits.length === 8) digits = `266${digits}`;
    // If 9-digit (e.g. 558000000 with leading area digit), prepend 266
    if (digits.length === 9 && !digits.startsWith('266')) digits = `266${digits}`;
    return digits;
  }

  // Sanitize description to only alphanumeric + spaces (M-PESA regex: ^[0-9a-zA-Z \w+]{1,256}$)
  private sanitizeDesc(raw: string): string {
    return raw.replace(/[^\w ]/g, '').slice(0, 256) || 'Payment';
  }

  private resolveErrorMessage(code: string, desc?: string): string {
    return INS_ERROR_MESSAGES[code] ?? desc ?? `M-PESA error ${code}`;
  }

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
      throw new Error(`M-PESA getSession failed: ${response.data?.output_ResponseDesc ?? 'no session ID'}`);
    }

    return {
      token: sessionId,
      expiresAt: new Date(Date.now() + SESSION_TTL_MS),
    };
  }

  private async getEncryptedSessionKey(config: MpesaConfig, merchantId: string, isRetry = false): Promise<string> {
    if (isRetry) {
      await this.sessionCache.invalidate(merchantId, 'MPESA');
    }

    const isFreshSession = !(await this.sessionCache.hasValid(merchantId, 'MPESA'));
    const rawSessionKey = await this.sessionCache.getToken(
      merchantId,
      'MPESA',
      () => this.authenticate(config),
    );

    // Vodacom docs: "SessionID can take up to 30 seconds to become 'live' in the system"
    // On a fresh session, wait 5 seconds before first use to avoid immediate 401s.
    if (isFreshSession) {
      this.logger.log(`Fresh M-PESA session obtained for merchant ${merchantId} — waiting 5s for activation`);
      await new Promise(resolve => setTimeout(resolve, 5_000));
    }

    const publicKey = this.getPublicKey(config.baseUrl);
    return this.encryptKey(rawSessionKey, publicKey);
  }

  async execute(params: ExecuteParams): Promise<PaymentExecutionResult> {
    const config = this.parseConfig(params.pspConfig);

    const thirdPartyConvId = `GLNK${params.paymentId.replace(/-/g, '').slice(0, 36)}`;
    const transactionRef = params.paymentId.replace(/-/g, '').slice(0, 20).toUpperCase();

    if (params.direction === 'CREDIT') {
      const receiverShortCode = params.payee['shortCode'] as string | undefined;
      const description = this.sanitizeDesc(
        (params.payee['description'] as string | undefined) ?? (params.payer['name'] as string | undefined) ?? 'Payment',
      );

      if (receiverShortCode) {
        // B2B — business wallet recipient (e.g. IthembaHealth paying a provider shortcode)
        return this.doB2B(config, params, receiverShortCode, thirdPartyConvId, transactionRef, description, false);
      }

      // B2C — personal wallet recipient (settlement payout, salary, refund)
      const recipientPhone = params.payee['phone'] as string | undefined
        ?? params.payee['mobileNumber'] as string | undefined;
      if (!recipientPhone) {
        return {
          status: 'FAILED',
          pspReference: null,
          failureReason: 'M-PESA CREDIT requires either payee.shortCode (B2B) or payee.phone (B2C)',
          rawResponse: null,
        };
      }
      const msisdn = this.normalizeMsisdn(recipientPhone);
      return this.doB2C(config, params, msisdn, thirdPartyConvId, transactionRef, description, false);
    }

    // Direct Debit — silent mandate-based collection (no USSD prompt)
    if (params.storedToken?.mandateId) {
      return this.doDirectDebitPayment(config, params, thirdPartyConvId, false);
    }

    // C2B — collect from payer via USSD push
    const mobileNumber = params.payer['phone'] as string | undefined
      ?? params.payer['mobileNumber'] as string | undefined;
    if (!mobileNumber) {
      return { status: 'FAILED', pspReference: null, failureReason: 'payer.phone required for M-PESA C2B', rawResponse: null };
    }
    const msisdn = this.normalizeMsisdn(mobileNumber);
    const description = this.sanitizeDesc(
      (params.payer['description'] as string | undefined) ?? (params.payee['name'] as string | undefined) ?? 'Payment',
    );
    return this.doC2B(config, params, msisdn, thirdPartyConvId, transactionRef, description, false);
  }

  private async doC2B(
    config: MpesaConfig,
    params: ExecuteParams,
    msisdn: string,
    thirdPartyConvId: string,
    transactionRef: string,
    description: string,
    isRetry: boolean,
  ): Promise<PaymentExecutionResult> {
    let encryptedSessionKey: string;
    try {
      encryptedSessionKey = await this.getEncryptedSessionKey(config, params.merchantId, isRetry);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      return { status: 'FAILED', pspReference: null, failureReason: msg, rawResponse: null };
    }

    try {
      const response = await axios.post<MpesaC2bResponse>(
        `${config.baseUrl}/c2bPayment/singleStage/`,
        {
          input_Amount: (params.amountMinor / 100).toFixed(2),
          input_Country: 'LES',
          input_Currency: 'LSL',
          input_CustomerMSISDN: msisdn,
          input_ServiceProviderCode: config.shortCode,
          input_ThirdPartyConversationID: thirdPartyConvId,
          input_TransactionReference: transactionRef,
          input_PurchasedItemsDesc: description,
        },
        {
          headers: {
            'Authorization': `Bearer ${encryptedSessionKey}`,
            'Content-Type': 'application/json',
            'Origin': config.callbackBaseUrl,
          },
          timeout: 120_000, // 2 min — synchronous flow waits for customer USSD response
        },
      );

      const body = response.data;
      const code = body?.output_ResponseCode ?? '';
      // Prefer TransactionID — it's what Reversal needs. Async initial responses only have
      // ConversationID; the callback handler upgrades pspReference to TransactionID on completion.
      const pspReference = body?.output_TransactionID ?? body?.output_ConversationID ?? null;

      if (code === 'INS-0') {
        // If output_TransactionID present → customer already confirmed (sync success)
        // If only output_ConversationID → USSD sent, waiting for customer (async)
        const isSynchronous = !!body?.output_TransactionID;
        return {
          status: isSynchronous ? 'SUCCESS' : 'PENDING',
          pspReference,
          failureReason: null,
          rawResponse: body,
        };
      }

      return {
        status: 'FAILED',
        pspReference,
        failureReason: this.resolveErrorMessage(code, body?.output_ResponseDesc),
        rawResponse: body,
      };
    } catch (err: unknown) {
      const e = err as { response?: { data?: unknown; status?: number }; message?: string };

      // 401 on first attempt may mean new session not yet active — retry once
      if (e?.response?.status === 401 && !isRetry) {
        this.logger.warn(`M-PESA 401 on paymentId=${params.paymentId} — session may still be warming up, retrying`);
        await new Promise(resolve => setTimeout(resolve, 10_000));
        return this.doC2B(config, params, msisdn, thirdPartyConvId, transactionRef, description, true);
      }

      this.logger.error(`M-PESA C2B failed paymentId=${params.paymentId}`, e?.message);
      return {
        status: 'FAILED',
        pspReference: null,
        failureReason: e?.message ?? 'M-PESA request failed',
        rawResponse: e?.response?.data ?? null,
      };
    }
  }

  private async doB2C(
    config: MpesaConfig,
    params: ExecuteParams,
    msisdn: string,
    thirdPartyConvId: string,
    transactionRef: string,
    description: string,
    isRetry: boolean,
  ): Promise<PaymentExecutionResult> {
    let encryptedSessionKey: string;
    try {
      encryptedSessionKey = await this.getEncryptedSessionKey(config, params.merchantId, isRetry);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      return { status: 'FAILED', pspReference: null, failureReason: msg, rawResponse: null };
    }

    try {
      const response = await axios.post<MpesaB2cResponse>(
        `${config.baseUrl}/b2cPayment/`,
        {
          input_Amount: (params.amountMinor / 100).toFixed(2),
          input_Country: 'LES',
          input_Currency: 'LSL',
          input_CustomerMSISDN: msisdn,
          input_ServiceProviderCode: config.shortCode,
          input_ThirdPartyConversationID: thirdPartyConvId,
          input_TransactionReference: transactionRef,
          input_PaymentItemsDesc: description,
        },
        {
          headers: {
            'Authorization': `Bearer ${encryptedSessionKey}`,
            'Content-Type': 'application/json',
            'Origin': config.callbackBaseUrl,
          },
          timeout: 120_000,
        },
      );

      const body = response.data;
      const code = body?.output_ResponseCode ?? '';
      const pspReference = body?.output_TransactionID ?? body?.output_ConversationID ?? null;

      if (code === 'INS-0') {
        const isSynchronous = !!body?.output_TransactionID;
        return { status: isSynchronous ? 'SUCCESS' : 'PENDING', pspReference, failureReason: null, rawResponse: body };
      }

      return {
        status: 'FAILED',
        pspReference,
        failureReason: this.resolveErrorMessage(code, body?.output_ResponseDesc),
        rawResponse: body,
      };
    } catch (err: unknown) {
      const e = err as { response?: { data?: unknown; status?: number }; message?: string };
      if (e?.response?.status === 401 && !isRetry) {
        this.logger.warn(`M-PESA B2C 401 on paymentId=${params.paymentId} — retrying after session warmup`);
        await new Promise(resolve => setTimeout(resolve, 10_000));
        return this.doB2C(config, params, msisdn, thirdPartyConvId, transactionRef, description, true);
      }
      this.logger.error(`M-PESA B2C failed paymentId=${params.paymentId}`, e?.message);
      return {
        status: 'FAILED',
        pspReference: null,
        failureReason: e?.message ?? 'M-PESA B2C request failed',
        rawResponse: e?.response?.data ?? null,
      };
    }
  }

  private async doB2B(
    config: MpesaConfig,
    params: ExecuteParams,
    receiverShortCode: string,
    thirdPartyConvId: string,
    transactionRef: string,
    description: string,
    isRetry: boolean,
  ): Promise<PaymentExecutionResult> {
    let encryptedSessionKey: string;
    try {
      encryptedSessionKey = await this.getEncryptedSessionKey(config, params.merchantId, isRetry);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      return { status: 'FAILED', pspReference: null, failureReason: msg, rawResponse: null };
    }

    try {
      const response = await axios.post<MpesaB2bResponse>(
        `${config.baseUrl}/b2bPayment/`,
        {
          input_Amount: (params.amountMinor / 100).toFixed(2),
          input_Country: 'LES',
          input_Currency: 'LSL',
          input_PrimaryPartyCode: config.shortCode,
          input_ReceiverPartyCode: receiverShortCode,
          input_ThirdPartyConversationID: thirdPartyConvId,
          input_TransactionReference: transactionRef,
          input_PurchasedItemsDesc: description,
        },
        {
          headers: {
            'Authorization': `Bearer ${encryptedSessionKey}`,
            'Content-Type': 'application/json',
            'Origin': config.callbackBaseUrl,
          },
          timeout: 120_000,
        },
      );

      const body = response.data;
      const code = body?.output_ResponseCode ?? '';
      const pspReference = body?.output_TransactionID ?? body?.output_ConversationID ?? null;

      if (code === 'INS-0') {
        const isSynchronous = !!body?.output_TransactionID;
        return { status: isSynchronous ? 'SUCCESS' : 'PENDING', pspReference, failureReason: null, rawResponse: body };
      }

      return {
        status: 'FAILED',
        pspReference,
        failureReason: this.resolveErrorMessage(code, body?.output_ResponseDesc),
        rawResponse: body,
      };
    } catch (err: unknown) {
      const e = err as { response?: { data?: unknown; status?: number }; message?: string };
      if (e?.response?.status === 401 && !isRetry) {
        this.logger.warn(`M-PESA B2B 401 on paymentId=${params.paymentId} — retrying after session warmup`);
        await new Promise(resolve => setTimeout(resolve, 10_000));
        return this.doB2B(config, params, receiverShortCode, thirdPartyConvId, transactionRef, description, true);
      }
      this.logger.error(`M-PESA B2B failed paymentId=${params.paymentId}`, e?.message);
      return {
        status: 'FAILED',
        pspReference: null,
        failureReason: e?.message ?? 'M-PESA B2B request failed',
        rawResponse: e?.response?.data ?? null,
      };
    }
  }

  private async doDirectDebitPayment(
    config: MpesaConfig,
    params: ExecuteParams,
    thirdPartyConvId: string,
    isRetry: boolean,
  ): Promise<PaymentExecutionResult> {
    const { mandateId, msisdnToken, mandateReference, mobileNumber } = params.storedToken!;

    if (!mandateReference) {
      return { status: 'FAILED', pspReference: null, failureReason: 'storedToken.mandateReference required for Direct Debit payment', rawResponse: null };
    }

    let encryptedSessionKey: string;
    try {
      encryptedSessionKey = await this.getEncryptedSessionKey(config, params.merchantId, isRetry);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      return { status: 'FAILED', pspReference: null, failureReason: msg, rawResponse: null };
    }

    const body: Record<string, string> = {
      input_Amount: (params.amountMinor / 100).toFixed(2),
      input_Country: 'LES',
      input_Currency: 'LSL',
      input_ServiceProviderCode: config.shortCode,
      input_ThirdPartyReference: mandateReference,
      input_ThirdPartyConversationID: thirdPartyConvId,
    };
    if (msisdnToken) body['input_MsisdnToken'] = msisdnToken;
    if (mobileNumber) body['input_CustomerMSISDN'] = this.normalizeMsisdn(mobileNumber);
    if (mandateId) body['input_MandateID'] = mandateId;

    try {
      const response = await axios.post<MpesaDirectDebitPaymentResponse>(
        `${config.baseUrl}/directDebitPayment/`,
        body,
        {
          headers: {
            'Authorization': `Bearer ${encryptedSessionKey}`,
            'Content-Type': 'application/json',
            'Origin': config.callbackBaseUrl,
          },
          timeout: 60_000,
        },
      );

      const data = response.data;
      const code = data?.output_ResponseCode ?? '';
      const pspReference = data?.output_TransactionID ?? data?.output_ConversationID ?? null;

      if (code === 'INS-0') {
        const isSynchronous = !!data?.output_TransactionID;
        return { status: isSynchronous ? 'SUCCESS' : 'PENDING', pspReference, failureReason: null, rawResponse: data };
      }

      return {
        status: 'FAILED',
        pspReference,
        failureReason: this.resolveErrorMessage(code, data?.output_ResponseDesc),
        rawResponse: data,
      };
    } catch (err: unknown) {
      const e = err as { response?: { data?: unknown; status?: number }; message?: string };
      if (e?.response?.status === 401 && !isRetry) {
        this.logger.warn(`Direct Debit payment 401 paymentId=${params.paymentId} — retrying`);
        await new Promise(resolve => setTimeout(resolve, 10_000));
        return this.doDirectDebitPayment(config, params, thirdPartyConvId, true);
      }
      this.logger.error(`Direct Debit payment failed paymentId=${params.paymentId}`, e?.message);
      return {
        status: 'FAILED',
        pspReference: null,
        failureReason: e?.message ?? 'Direct Debit payment failed',
        rawResponse: e?.response?.data ?? null,
      };
    }
  }

  async createMandate(params: CreateMandateParams): Promise<CreateMandateResult> {
    const config = this.parseConfig(params.pspConfig);
    const msisdn = this.normalizeMsisdn(params.customerPhone);
    const thirdPartyConvId = `GLNKM${params.thirdPartyReference.replace(/[^a-zA-Z0-9]/g, '').slice(0, 35)}`;

    let encryptedSessionKey: string;
    try {
      encryptedSessionKey = await this.getEncryptedSessionKey(config, params.merchantId);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      return { success: false, failureReason: msg, rawResponse: null };
    }

    const body: Record<string, string> = {
      input_CustomerMSISDN: msisdn,
      input_Country: 'LES',
      input_ServiceProviderCode: config.shortCode,
      input_ThirdPartyReference: params.thirdPartyReference,
      input_ThirdPartyConversationID: thirdPartyConvId,
      input_AgreedTC: params.agreedTC ? '1' : '0',
    };
    if (params.frequency) body['input_Frequency'] = params.frequency;
    if (params.firstPaymentDate) body['input_FirstPaymentDate'] = params.firstPaymentDate;
    if (params.startRangeOfDays) body['input_StartRangeOfDays'] = params.startRangeOfDays;
    if (params.endRangeOfDays) body['input_EndRangeOfDays'] = params.endRangeOfDays;
    if (params.expiryDate) body['input_ExpiryDate'] = params.expiryDate;

    try {
      const response = await axios.post<MpesaDirectDebitCreateResponse>(
        `${config.baseUrl}/directDebitCreation/`,
        body,
        {
          headers: {
            'Authorization': `Bearer ${encryptedSessionKey}`,
            'Content-Type': 'application/json',
            'Origin': config.callbackBaseUrl,
          },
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

      return {
        success: false,
        failureReason: this.resolveErrorMessage(code, data?.output_ResponseDesc),
        rawResponse: data,
      };
    } catch (err: unknown) {
      const e = err as { response?: { data?: unknown }; message?: string };
      this.logger.error(`Direct Debit creation failed merchantId=${params.merchantId}`, e?.message);
      return {
        success: false,
        failureReason: e?.message ?? 'Direct Debit creation failed',
        rawResponse: e?.response?.data ?? null,
      };
    }
  }

  async queryBeneficiary(params: QueryBeneficiaryParams): Promise<QueryBeneficiaryResult> {
    const config = this.parseConfig(params.pspConfig);
    const msisdn = this.normalizeMsisdn(params.customerPhone);

    let encryptedSessionKey: string;
    try {
      encryptedSessionKey = await this.getEncryptedSessionKey(config, params.merchantId);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      return { found: false, failureReason: msg };
    }

    const queryConvId = `GLNKKYC${params.customerPhone.replace(/\D/g, '').slice(-10)}`;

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
            input_CustomerMSISDN: msisdn,
            input_Country: 'LES',
            input_ServiceProviderCode: config.shortCode,
            input_ThirdPartyConversationID: queryConvId,
            input_KycQueryType: 'Name',
          },
          headers: {
            'Authorization': `Bearer ${encryptedSessionKey}`,
            'Content-Type': 'application/json',
            'Origin': config.callbackBaseUrl,
          },
          timeout: 30_000,
        },
      );

      const data = response.data;
      const code = data?.output_ResponseCode ?? '';

      if (code === 'INS-0') {
        return {
          found: true,
          firstName: data?.output_CustomerFirstName,
          lastName: data?.output_CustomerLastName,
        };
      }

      return {
        found: false,
        failureReason: this.resolveErrorMessage(code, data?.output_ResponseDesc),
      };
    } catch (err: unknown) {
      const e = err as { response?: { data?: unknown }; message?: string };
      return { found: false, failureReason: e?.message ?? 'Beneficiary query failed' };
    }
  }

  async queryDirectDebit(params: QueryDirectDebitParams): Promise<QueryDirectDebitResult> {
    const config = this.parseConfig(params.pspConfig);

    let encryptedSessionKey: string;
    try {
      encryptedSessionKey = await this.getEncryptedSessionKey(config, params.merchantId);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      return { found: false, failureReason: msg };
    }

    const queryConvId = `GLNKQD${params.mandateId.slice(0, 10)}${Date.now().toString().slice(-6)}`;

    try {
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
        {
          params: {
            input_QueryBalanceAmount: params.checkBalance ? 'True' : 'False',
            ...(params.checkBalance && params.balanceAmount !== undefined
              ? { input_BalanceAmount: String(params.balanceAmount) }
              : {}),
            input_Country: 'LES',
            input_MsisdnToken: params.msisdnToken,
            input_ServiceProviderCode: config.shortCode,
            input_ThirdPartyConversationID: queryConvId,
            input_ThirdPartyReference: params.mandateReference,
            input_MandateID: params.mandateId,
            input_Currency: params.currency,
          },
          headers: {
            'Authorization': `Bearer ${encryptedSessionKey}`,
            'Content-Type': 'application/json',
            'Origin': config.callbackBaseUrl,
          },
          timeout: 30_000,
        },
      );

      const data = response.data;
      const code = data?.output_ResponseCode ?? '';

      if (code === 'INS-0') {
        return {
          found: true,
          mandateStatus: data?.output_MandateStatus,
          accountStatus: data?.output_AccountStatus,
          sufficientBalance: data?.output_SufficientBalance?.toLowerCase() === 'true',
          firstPaymentDate: data?.output_FirstPaymentDate,
          frequency: data?.output_Frequency,
          paymentDayFrom: data?.output_PaymentDayFrom,
          paymentDayTo: data?.output_PaymentDayTo,
          expiryDate: data?.output_ExpiryDate,
        };
      }

      return {
        found: false,
        failureReason: this.resolveErrorMessage(code, data?.output_ResponseDesc),
      };
    } catch (err: unknown) {
      const e = err as { response?: { data?: unknown }; message?: string };
      return { found: false, failureReason: e?.message ?? 'Direct debit query failed' };
    }
  }

  async cancelDirectDebit(params: CancelDirectDebitParams): Promise<CancelDirectDebitResult> {
    const config = this.parseConfig(params.pspConfig);

    let encryptedSessionKey: string;
    try {
      encryptedSessionKey = await this.getEncryptedSessionKey(config, params.merchantId);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      return { success: false, failureReason: msg };
    }

    const convId = `GLNKDC${params.mandateId.slice(0, 10)}${Date.now().toString().slice(-6)}`;

    try {
      const response = await axios.put<{
        output_ResponseCode?: string;
        output_ResponseDesc?: string;
      }>(
        `${config.baseUrl}/directDebitCancel/`,
        {
          input_Country: 'LES',
          input_MsisdnToken: params.msisdnToken,
          input_ServiceProviderCode: config.shortCode,
          input_ThirdPartyReference: params.mandateReference,
          input_ThirdPartyConversationID: convId,
          input_MandateID: params.mandateId,
        },
        {
          headers: {
            'Authorization': `Bearer ${encryptedSessionKey}`,
            'Content-Type': 'application/json',
            'Origin': config.callbackBaseUrl,
          },
          timeout: 30_000,
        },
      );

      const code = response.data?.output_ResponseCode ?? '';

      if (code === 'INS-0') {
        return { success: true };
      }

      return {
        success: false,
        failureReason: this.resolveErrorMessage(code, response.data?.output_ResponseDesc),
      };
    } catch (err: unknown) {
      const e = err as { response?: { data?: { output_ResponseCode?: string; output_ResponseDesc?: string } }; message?: string };
      const code = e?.response?.data?.output_ResponseCode ?? '';
      // INS-6 means mandate already doesn't exist on Vodacom's side — treat as already cancelled
      if (code === 'INS-6') return { success: true };
      return { success: false, failureReason: e?.message ?? 'Direct debit cancel failed' };
    }
  }

  async getStatus(params: GetStatusParams): Promise<PaymentExecutionResult> {
    if (!params.pspReference) {
      return { status: 'PENDING', pspReference: null, failureReason: null, rawResponse: null };
    }

    const config = this.parseConfig(params.pspConfig);
    let encryptedSessionKey: string;
    try {
      encryptedSessionKey = await this.getEncryptedSessionKey(config, params.merchantId);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      this.logger.warn(`getStatus session error paymentId=${params.paymentId}: ${msg}`);
      return { status: 'PENDING', pspReference: params.pspReference, failureReason: null, rawResponse: null };
    }

    const queryConvId = `GLNKQS${params.paymentId.replace(/-/g, '').slice(0, 34)}`;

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
            input_QueryReference: params.pspReference,
            input_Country: 'LES',
            input_ServiceProviderCode: config.shortCode,
            input_ThirdPartyConversationID: queryConvId,
          },
          headers: {
            'Authorization': `Bearer ${encryptedSessionKey}`,
            'Content-Type': 'application/json',
            'Origin': config.callbackBaseUrl,
          },
          timeout: 30_000,
        },
      );

      const data = response.data;
      const code = data?.output_ResponseCode ?? '';

      if (code !== 'INS-0') {
        this.logger.warn(`getStatus non-zero response paymentId=${params.paymentId} code=${code}`);
        return { status: 'PENDING', pspReference: params.pspReference, failureReason: null, rawResponse: data };
      }

      const txStatus = (data?.output_ResponseTransactionStatus ?? '').toLowerCase();
      const isReversed = data?.output_Reversed?.toLowerCase() === 'true';
      const resolvedTxId = data?.output_OriginalTransactionID ?? params.pspReference;

      if (isReversed) {
        return { status: 'FAILED', pspReference: resolvedTxId, failureReason: 'Transaction reversed', rawResponse: data };
      }

      if (txStatus === 'completed') {
        return { status: 'SUCCESS', pspReference: resolvedTxId, failureReason: null, rawResponse: data };
      }

      if (txStatus === 'failed' || txStatus === 'rejected' || txStatus === 'cancelled') {
        return {
          status: 'FAILED',
          pspReference: resolvedTxId,
          failureReason: data?.output_ResponseDesc ?? `M-PESA transaction ${txStatus}`,
          rawResponse: data,
        };
      }

      // Pending / unknown status — stay PENDING
      return { status: 'PENDING', pspReference: resolvedTxId, failureReason: null, rawResponse: data };
    } catch (err: unknown) {
      const e = err as { response?: { data?: unknown }; message?: string };
      this.logger.warn(`getStatus request failed paymentId=${params.paymentId}`, e?.message);
      return { status: 'PENDING', pspReference: params.pspReference, failureReason: null, rawResponse: e?.response?.data ?? null };
    }
  }

  async refund(params: RefundParams): Promise<PaymentExecutionResult> {
    const config = this.parseConfig(params.pspConfig);
    const merchantId = (params as RefundParams & { merchantId?: string }).merchantId ?? '';

    // Reversal requires the original M-PESA TransactionID (output_TransactionID from the original
    // payment), not the ConversationID. The payments service must pass it as originalPspReference.
    if (!params.originalPspReference) {
      return {
        status: 'FAILED',
        pspReference: null,
        failureReason: 'Cannot reverse M-PESA payment — original TransactionID not available',
        rawResponse: null,
      };
    }

    return this.doReversal(config, merchantId, params, false);
  }

  private async doReversal(
    config: MpesaConfig,
    merchantId: string,
    params: RefundParams,
    isRetry: boolean,
  ): Promise<PaymentExecutionResult> {
    let encryptedSessionKey: string;
    try {
      encryptedSessionKey = await this.getEncryptedSessionKey(config, merchantId, isRetry);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      return { status: 'FAILED', pspReference: null, failureReason: msg, rawResponse: null };
    }

    const thirdPartyConvId = `GLNKR${params.paymentId.replace(/-/g, '').slice(0, 35)}`;

    // input_ReversalAmount is optional — omit for full reversal, include for partial
    const body: Record<string, string> = {
      input_Country: 'LES',
      input_TransactionID: params.originalPspReference,
      input_ServiceProviderCode: config.shortCode,
      input_ThirdPartyConversationID: thirdPartyConvId,
    };
    if (params.amountMinor) {
      body['input_ReversalAmount'] = (params.amountMinor / 100).toFixed(2);
    }

    try {
      const response = await axios.put<MpesaC2bResponse>(
        `${config.baseUrl}/reversal/`,
        body,
        {
          headers: {
            'Authorization': `Bearer ${encryptedSessionKey}`,
            'Content-Type': 'application/json',
            'Origin': config.callbackBaseUrl,
          },
          timeout: 120_000,
        },
      );

      const data = response.data;
      const code = data?.output_ResponseCode ?? '';
      const pspReference = data?.output_ConversationID ?? data?.output_TransactionID ?? null;

      if (code === 'INS-0') {
        const isSynchronous = !!data?.output_TransactionID;
        return { status: isSynchronous ? 'SUCCESS' : 'PENDING', pspReference, failureReason: null, rawResponse: data };
      }

      return {
        status: 'FAILED',
        pspReference,
        failureReason: this.resolveErrorMessage(code, data?.output_ResponseDesc),
        rawResponse: data,
      };
    } catch (err: unknown) {
      const e = err as { response?: { data?: unknown; status?: number }; message?: string };
      if (e?.response?.status === 401 && !isRetry) {
        this.logger.warn(`M-PESA Reversal 401 on paymentId=${params.paymentId} — retrying`);
        await new Promise(resolve => setTimeout(resolve, 10_000));
        return this.doReversal(config, merchantId, params, true);
      }
      this.logger.error(`M-PESA Reversal failed paymentId=${params.paymentId}`, e?.message);
      return {
        status: 'FAILED',
        pspReference: null,
        failureReason: e?.message ?? 'M-PESA reversal request failed',
        rawResponse: e?.response?.data ?? null,
      };
    }
  }
}
