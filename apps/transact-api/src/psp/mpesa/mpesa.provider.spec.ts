import axios from 'axios';
import { MpesaPaymentProvider } from './mpesa.provider';
import type { PspSessionCacheService } from '../psp-session-cache.service';
import type { ExecuteParams, GetStatusParams, RefundParams } from '../payment-provider.interface';
import type { MpesaConfig } from './mpesa.types';

jest.mock('axios');
const mockedAxios = axios as jest.Mocked<typeof axios>;

const config: MpesaConfig = {
  apiKey: 'test-api-key',
  shortCode: '000000',
  baseUrl: 'https://openapi.m-pesa.com/sandbox/ipg/v2/vodacomLES',
  callbackBaseUrl: 'https://transact.golink.co.ls',
};

const sessionCache = {
  hasValid: jest.fn().mockResolvedValue(true), // warm session: no 5s activation wait
  getToken: jest.fn().mockResolvedValue('session-key'),
  invalidate: jest.fn().mockResolvedValue(undefined),
};

function baseParams(overrides: Partial<ExecuteParams> = {}): ExecuteParams {
  return {
    paymentId: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
    merchantId: 'merchant-1',
    direction: 'DEBIT',
    transactionType: 'C2B',
    amountMinor: 1050,
    currency: 'LSL',
    payer: { phone: '5800 1234' },
    payee: { name: 'Acme & Sons' },
    merchantReference: 'inv-2026/001',
    pspConfig: config as unknown as Record<string, unknown>,
    ...overrides,
  };
}

function httpError(status: number, data?: unknown) {
  return Object.assign(new Error(`Request failed with status code ${status}`), { response: { status, data } });
}

describe('MpesaPaymentProvider', () => {
  let provider: MpesaPaymentProvider;

  beforeEach(() => {
    jest.clearAllMocks();
    sessionCache.hasValid.mockResolvedValue(true);
    sessionCache.getToken.mockResolvedValue('session-key');
    provider = new MpesaPaymentProvider(sessionCache as unknown as PspSessionCacheService);
  });

  describe('C2B request contract', () => {
    it('sends the documented singleStage payload with normalized fields', async () => {
      mockedAxios.post.mockResolvedValue({ data: { output_ResponseCode: 'INS-0', output_TransactionID: 'TX1', output_ConversationID: 'CONV1' } });

      await provider.execute(baseParams());

      const [url, body, opts] = mockedAxios.post.mock.calls[0];
      expect(url).toBe(`${config.baseUrl}/c2bPayment/singleStage/`);
      expect(body).toEqual({
        input_Amount: '10.50',
        input_Country: 'LES',
        input_Currency: 'LSL',
        input_CustomerMSISDN: '26658001234',
        input_ServiceProviderCode: '000000',
        input_ThirdPartyConversationID: 'a1b2c3d4e5f67890abcdef1234567890',
        input_TransactionReference: 'INV2026001',
        input_PurchasedItemsDesc: 'Acme  Sons',
      });
      const headers = (opts as { headers: Record<string, string> }).headers;
      // Session key is RSA-encrypted per call, never sent raw.
      expect(headers['Authorization']).toMatch(/^Bearer [A-Za-z0-9+/=]{100,}$/);
      expect(headers['Authorization']).not.toContain('session-key');
      expect(headers['Origin']).toBe(config.callbackBaseUrl);
    });

    it('uses a stable conversation ID per payment so retries are recognizable', async () => {
      mockedAxios.post.mockResolvedValue({ data: { output_ResponseCode: 'INS-0', output_ConversationID: 'C' } });
      await provider.execute(baseParams());
      await provider.execute(baseParams());
      const ids = mockedAxios.post.mock.calls.map(c => (c[1] as Record<string, string>)['input_ThirdPartyConversationID']);
      expect(ids[0]).toBe(ids[1]);
    });

    it('fails without calling M-PESA when the payer phone is missing', async () => {
      const result = await provider.execute(baseParams({ payer: {} }));
      expect(result.status).toBe('FAILED');
      expect(mockedAxios.post).not.toHaveBeenCalled();
    });
  });

  describe('C2B result interpretation', () => {
    it('INS-0 with a TransactionID is SUCCESS', async () => {
      mockedAxios.post.mockResolvedValue({ data: { output_ResponseCode: 'INS-0', output_TransactionID: 'TX1', output_ConversationID: 'CONV1' } });
      expect(await provider.execute(baseParams())).toMatchObject({ status: 'SUCCESS', pspReference: 'TX1' });
    });

    it('INS-0 without a TransactionID is PENDING on the conversation ID', async () => {
      mockedAxios.post.mockResolvedValue({ data: { output_ResponseCode: 'INS-0', output_ConversationID: 'CONV1' } });
      expect(await provider.execute(baseParams())).toMatchObject({ status: 'PENDING', pspReference: 'CONV1', failureReason: null });
    });

    it.each([
      ['INS-6', 'incorrect PIN or customer cancelled'],
      ['INS-2006', 'Insufficient'],
      ['INS-2051', 'Invalid MSISDN'],
      ['INS-999', 'Invalid Use Case'],
    ])('HTTP 400 with definitive %s is FAILED, not left unresolved', async (code, reason) => {
      mockedAxios.post.mockRejectedValue(httpError(400, { output_ResponseCode: code, output_ResponseDesc: 'Invalid Use Case', output_ConversationID: 'CONV9' }));
      const result = await provider.execute(baseParams());
      expect(result.status).toBe('FAILED');
      expect(result.pspReference).toBe('CONV9');
      expect(result.failureReason).toContain(reason);
    });

    it.each(['INS-1', 'INS-9', 'INS-10', 'INS-12345'])('%s is never reported as FAILED', async (code) => {
      mockedAxios.post.mockResolvedValue({ data: { output_ResponseCode: code, output_ConversationID: 'CONV2' } });
      const ok = await provider.execute(baseParams());
      mockedAxios.post.mockRejectedValue(httpError(500, { output_ResponseCode: code }));
      const err = await provider.execute(baseParams());
      for (const r of [ok, err]) {
        expect(r.status).toBe('PENDING');
        expect(r.failureReason).toMatch(/outcome unknown/);
      }
      expect(ok.pspReference).toBe('CONV2');
    });

    it('a network failure with no response is unresolved', async () => {
      mockedAxios.post.mockRejectedValue(Object.assign(new Error('socket hang up'), { code: 'ECONNRESET' }));
      expect(await provider.execute(baseParams())).toMatchObject({ status: 'PENDING', pspReference: null });
    });

    it('an HTML gateway error body is unresolved', async () => {
      mockedAxios.post.mockRejectedValue(httpError(502, '<html>Bad gateway</html>'));
      expect((await provider.execute(baseParams())).status).toBe('PENDING');
    });

    it('a session-key failure before sending is FAILED and sends nothing', async () => {
      sessionCache.getToken.mockRejectedValue(new Error('M-PESA getSession failed: INS-989'));
      const result = await provider.execute(baseParams());
      expect(result).toMatchObject({ status: 'FAILED', pspReference: null });
      expect(mockedAxios.post).not.toHaveBeenCalled();
    });
  });

  describe('expired session (HTTP 401)', () => {
    beforeEach(() => jest.useFakeTimers());
    afterEach(() => jest.useRealTimers());

    it('invalidates the cached session and retries once', async () => {
      mockedAxios.post
        .mockRejectedValueOnce(httpError(401, { output_ResponseCode: 'INS-989' }))
        .mockResolvedValueOnce({ data: { output_ResponseCode: 'INS-0', output_TransactionID: 'TX2' } });

      const pending = provider.execute(baseParams());
      await jest.advanceTimersByTimeAsync(10_000);
      const result = await pending;

      expect(sessionCache.invalidate).toHaveBeenCalledWith('merchant-1', 'MPESA');
      expect(mockedAxios.post).toHaveBeenCalledTimes(2);
      expect(result).toMatchObject({ status: 'SUCCESS', pspReference: 'TX2' });
    });

    it('does not retry a second time', async () => {
      mockedAxios.post.mockRejectedValue(httpError(401, { output_ResponseCode: 'INS-989' }));
      const pending = provider.execute(baseParams());
      await jest.advanceTimersByTimeAsync(10_000);
      const result = await pending;
      expect(mockedAxios.post).toHaveBeenCalledTimes(2);
      expect(result.status).toBe('FAILED');
    });

    it('retries a 401 that carries no M-PESA result code', async () => {
      mockedAxios.post
        .mockRejectedValueOnce(httpError(401, { output_error: 'Session ID is invalid' }))
        .mockResolvedValueOnce({ data: { output_ResponseCode: 'INS-0', output_TransactionID: 'TX3' } });
      const pending = provider.execute(baseParams());
      await jest.advanceTimersByTimeAsync(10_000);
      expect(await pending).toMatchObject({ status: 'SUCCESS', pspReference: 'TX3' });
      expect(mockedAxios.post).toHaveBeenCalledTimes(2);
    });

    // Vodacom sandbox MSISDN 000000000004 (incorrect PIN) answers HTTP 401 + INS-6.
    it('never retries a 401 carrying INS-6 — no second USSD push to the customer', async () => {
      mockedAxios.post.mockRejectedValue(httpError(401, { output_ResponseCode: 'INS-6', output_ResponseDesc: 'Transaction Failed', output_ConversationID: 'CONV6' }));
      const result = await provider.execute(baseParams());
      expect(mockedAxios.post).toHaveBeenCalledTimes(1);
      expect(sessionCache.invalidate).not.toHaveBeenCalled();
      expect(result).toMatchObject({ status: 'FAILED', pspReference: 'CONV6' });
    });

    it('never retries a reversal rejected with 401 + INS-6', async () => {
      mockedAxios.put.mockRejectedValue(httpError(401, { output_ResponseCode: 'INS-6', output_ConversationID: 'CONVR' }));
      const result = await provider.refund({ paymentId: 'p1', merchantId: 'merchant-1', originalPspReference: '0000000000003', amountMinor: 1000, currency: 'LSL', pspConfig: config as unknown as Record<string, unknown> } as RefundParams);
      expect(mockedAxios.put).toHaveBeenCalledTimes(1);
      expect(result.status).toBe('FAILED');
    });
  });

  describe('fresh session activation', () => {
    it('waits for a newly issued session before the first call', async () => {
      jest.useFakeTimers();
      sessionCache.hasValid.mockResolvedValue(false);
      mockedAxios.post.mockResolvedValue({ data: { output_ResponseCode: 'INS-0', output_ConversationID: 'C' } });
      const pending = provider.execute(baseParams());
      await jest.advanceTimersByTimeAsync(4_000);
      expect(mockedAxios.post).not.toHaveBeenCalled();
      await jest.advanceTimersByTimeAsync(1_000);
      await pending;
      expect(mockedAxios.post).toHaveBeenCalledTimes(1);
      jest.useRealTimers();
    });
  });

  describe('routing', () => {
    beforeEach(() => mockedAxios.post.mockResolvedValue({ data: { output_ResponseCode: 'INS-0', output_TransactionID: 'T' } }));

    it('CREDIT to a phone is B2C', async () => {
      await provider.execute(baseParams({ direction: 'CREDIT', transactionType: 'B2C', payee: { phone: '62001234' } }));
      const [url, body] = mockedAxios.post.mock.calls[0];
      expect(url).toBe(`${config.baseUrl}/b2cPayment/`);
      expect(body).toMatchObject({ input_CustomerMSISDN: '26662001234', input_ServiceProviderCode: '000000' });
    });

    it('CREDIT to a shortcode is B2B', async () => {
      await provider.execute(baseParams({ direction: 'CREDIT', transactionType: 'B2B', payee: { shortCode: '123456' } }));
      const [url, body] = mockedAxios.post.mock.calls[0];
      expect(url).toBe(`${config.baseUrl}/b2bPayment/`);
      expect(body).toMatchObject({ input_PrimaryPartyCode: '000000', input_ReceiverPartyCode: '123456' });
    });

    it('CREDIT with neither phone nor shortcode fails locally', async () => {
      const result = await provider.execute(baseParams({ direction: 'CREDIT', payee: {} }));
      expect(result.status).toBe('FAILED');
      expect(mockedAxios.post).not.toHaveBeenCalled();
    });

    it('DEBIT with a mandate is a Direct Debit payment', async () => {
      await provider.execute(baseParams({
        transactionType: 'DIRECT_DEBIT',
        storedToken: { mandateId: '596146', mandateReference: 'MANDATE001', mobileNumber: '58001234' },
      }));
      const [url, body] = mockedAxios.post.mock.calls[0];
      expect(url).toBe(`${config.baseUrl}/directDebitPayment/`);
      expect(body).toMatchObject({ input_MandateID: '596146', input_ThirdPartyReference: 'MANDATE001', input_CustomerMSISDN: '26658001234' });
    });

    it('Direct Debit without a mandate reference fails locally', async () => {
      const result = await provider.execute(baseParams({ storedToken: { mandateId: '596146' } }));
      expect(result.status).toBe('FAILED');
      expect(mockedAxios.post).not.toHaveBeenCalled();
    });

    it('a Direct Debit HTTP 400 INS-999 (use case not enabled) is FAILED', async () => {
      mockedAxios.post.mockRejectedValue(httpError(400, { output_ResponseCode: 'INS-999', output_ResponseDesc: 'Invalid Use Case' }));
      const result = await provider.execute(baseParams({ storedToken: { mandateId: '1', mandateReference: 'M1', mobileNumber: '58001234' } }));
      expect(result.status).toBe('FAILED');
    });
  });

  describe('getStatus', () => {
    const statusParams: GetStatusParams = { paymentId: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890', merchantId: 'merchant-1', pspReference: 'TX1', pspConfig: config as unknown as Record<string, unknown> };

    it('queries by the saved reference', async () => {
      mockedAxios.get.mockResolvedValue({ data: { output_ResponseCode: 'INS-0', output_ResponseTransactionStatus: 'Completed' } });
      await provider.getStatus(statusParams);
      const [url, opts] = mockedAxios.get.mock.calls[0];
      expect(url).toBe(`${config.baseUrl}/queryTransactionStatus/`);
      expect((opts as { params: Record<string, string> }).params).toMatchObject({ input_QueryReference: 'TX1', input_ServiceProviderCode: '000000' });
    });

    it.each([
      ['Completed', 'false', 'SUCCESS'],
      ['Failed', 'false', 'FAILED'],
      ['Cancelled', 'false', 'FAILED'],
      ['Completed', 'true', 'FAILED'],
      ['Pending', 'false', 'PENDING'],
      ['', undefined, 'PENDING'],
    ])('status %s reversed=%s → %s', async (txStatus, reversed, expected) => {
      mockedAxios.get.mockResolvedValue({ data: { output_ResponseCode: 'INS-0', output_ResponseTransactionStatus: txStatus, output_Reversed: reversed } });
      expect((await provider.getStatus(statusParams)).status).toBe(expected);
    });

    it.each([
      ['non-INS-0 answer', () => mockedAxios.get.mockResolvedValue({ data: { output_ResponseCode: 'INS-23' } })],
      ['HTTP 400 INS-999', () => mockedAxios.get.mockRejectedValue(httpError(400, { output_ResponseCode: 'INS-999' }))],
      ['timeout', () => mockedAxios.get.mockRejectedValue(new Error('timeout of 30000ms exceeded'))],
      ['session failure', () => sessionCache.getToken.mockRejectedValue(new Error('down'))],
    ])('%s stays PENDING', async (_label, arrange) => {
      arrange();
      expect((await provider.getStatus(statusParams)).status).toBe('PENDING');
    });

    it('without a reference returns PENDING without calling M-PESA', async () => {
      expect((await provider.getStatus({ ...statusParams, pspReference: '' })).status).toBe('PENDING');
      expect(mockedAxios.get).not.toHaveBeenCalled();
    });
  });

  describe('refund (reversal)', () => {
    const refundParams: RefundParams = {
      paymentId: 'b1b2c3d4-e5f6-7890-abcd-ef1234567890', merchantId: 'merchant-1', originalPspReference: 'TX1',
      amountMinor: 500, currency: 'LSL', merchantReference: 'refund-1', pspConfig: config as unknown as Record<string, unknown>,
    };

    it('PUTs a partial reversal against the original TransactionID', async () => {
      mockedAxios.put.mockResolvedValue({ data: { output_ResponseCode: 'INS-0', output_TransactionID: 'R1', output_ConversationID: 'RC1' } });
      const result = await provider.refund(refundParams);
      const [url, body] = mockedAxios.put.mock.calls[0];
      expect(url).toBe(`${config.baseUrl}/reversal/`);
      expect(body).toMatchObject({ input_TransactionID: 'TX1', input_ReversalAmount: '5.00' });
      expect(result).toMatchObject({ status: 'SUCCESS', pspReference: 'RC1' });
    });

    it('requires the original reference', async () => {
      expect((await provider.refund({ ...refundParams, originalPspReference: '' })).status).toBe('FAILED');
      expect(mockedAxios.put).not.toHaveBeenCalled();
    });

    it('a reversal timeout is unresolved, not FAILED', async () => {
      mockedAxios.put.mockRejectedValue(new Error('timeout of 120000ms exceeded'));
      expect((await provider.refund(refundParams)).status).toBe('PENDING');
    });
  });

  describe('mandates', () => {
    it('createMandate returns the mandate identifiers on INS-0', async () => {
      mockedAxios.post.mockResolvedValue({ data: { output_ResponseCode: 'INS-0', output_MandateID: '596146', output_MsisdnToken: 'tok', output_TransactionReference: 'TR' } });
      const result = await provider.createMandate({ merchantId: 'merchant-1', customerPhone: '58001234', agreedTC: true, thirdPartyReference: 'MANDATE001', pspConfig: config as unknown as Record<string, unknown> });
      expect(result).toMatchObject({ success: true, mandateId: '596146', msisdnToken: 'tok' });
      expect(mockedAxios.post.mock.calls[0][1]).toMatchObject({ input_AgreedTC: '1', input_CustomerMSISDN: '26658001234' });
    });

    it('cancelDirectDebit treats INS-6 (mandate already gone) as cancelled', async () => {
      mockedAxios.put.mockRejectedValue(httpError(400, { output_ResponseCode: 'INS-6' }));
      const result = await provider.cancelDirectDebit({ merchantId: 'merchant-1', mandateId: '1', msisdnToken: 't', mandateReference: 'M', pspConfig: config as unknown as Record<string, unknown> });
      expect(result.success).toBe(true);
    });

    // Vodacom sandbox MSISDN 000000000003 rejects a mandate with HTTP 401 + INS-6.
    it('createMandate reports Vodacom\'s reason, not the bare HTTP status', async () => {
      mockedAxios.post.mockRejectedValue(httpError(401, { output_ResponseCode: 'INS-6', output_ResponseDesc: 'Transaction Failed' }));
      const result = await provider.createMandate({ merchantId: 'merchant-1', customerPhone: '58001234', agreedTC: true, thirdPartyReference: 'MANDATE001', pspConfig: config as unknown as Record<string, unknown> });
      expect(result).toMatchObject({ success: false, failureReason: 'Transaction failed — incorrect PIN or customer cancelled' });
    });

    it('a non-M-PESA error body (e.g. a gateway 503 page) gets a readable reason', async () => {
      mockedAxios.get.mockRejectedValue(httpError(503, '<html>503 Service Unavailable</html>'));
      const result = await provider.queryBeneficiary({ merchantId: 'merchant-1', customerPhone: '58001234', pspConfig: config as unknown as Record<string, unknown> });
      expect(result).toMatchObject({ found: false, failureReason: 'Beneficiary query failed (M-PESA HTTP 503)' });
    });
  });

  it('refuses live use until the production public key is configured', async () => {
    const live = { ...config, baseUrl: 'https://openapi.m-pesa.com/openapi/ipg/v2/vodacomLES' };
    sessionCache.getToken.mockImplementation((_m: string, _r: string, refresh: () => Promise<unknown>) => refresh());
    const result = await provider.execute(baseParams({ pspConfig: live as unknown as Record<string, unknown> }));
    expect(result.status).toBe('FAILED');
    expect(result.failureReason).toMatch(/live public key not configured/);
    expect(mockedAxios.get).not.toHaveBeenCalled();
    expect(mockedAxios.post).not.toHaveBeenCalled();
  });
});
