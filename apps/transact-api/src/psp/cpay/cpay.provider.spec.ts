import axios from 'axios';
import * as crypto from 'crypto';
import { CpayPaymentProvider } from './cpay.provider';
import type { ConfirmOtpParams, ExecuteParams } from '../payment-provider.interface';
import type { CpayConfig } from './cpay.types';

jest.mock('axios');
const mockedAxios = axios as jest.Mocked<typeof axios>;

const config: CpayConfig = {
  clientCode: 'CLIENT-1',
  apiKey: 'test-api-key',
  merchantCode: 'MERCHANT-1',
  clientSecret: 'test-secret',
  baseUrl: 'https://cpay.test',
  callbackBaseUrl: 'https://transact.golink.co.ls',
};

function expectedChecksum(extTransactionId: string, amount: string, msisdn: string, otp?: string): string {
  const data = `${extTransactionId}${config.clientCode}${amount}${msisdn}${otp ?? ''}`;
  return crypto.createHmac('sha256', config.clientSecret).update(data).digest('hex');
}

function baseParams(overrides: Partial<ExecuteParams> = {}): ExecuteParams {
  return {
    paymentId: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
    merchantId: 'merchant-1',
    direction: 'DEBIT',
    transactionType: 'C2B',
    amountMinor: 15099,
    currency: 'LSL',
    payer: { phone: '+26663607190' },
    payee: {},
    merchantReference: 'ref-1',
    pspConfig: config as unknown as Record<string, unknown>,
    ...overrides,
  };
}

describe('CpayPaymentProvider', () => {
  let provider: CpayPaymentProvider;

  beforeEach(() => {
    provider = new CpayPaymentProvider();
    jest.clearAllMocks();
  });

  describe('capabilities', () => {
    it('declares C2B and B2C, not the old payroll-only type', () => {
      expect(provider.rail).toBe('CPAY');
      expect(provider.capabilities.has('C2B')).toBe(true);
      expect(provider.capabilities.has('B2C')).toBe(true);
    });
  });

  describe('execute — USSD push collection (DEBIT, no otpMedium)', () => {
    it('sends a checksum matching the documented HMAC formula and normalizes the msisdn', async () => {
      mockedAxios.post.mockResolvedValue({
        data: { return: { statusCode: '200', cPayTransactionId: 'CPT-1', description: 'OK' } },
      });

      const result = await provider.execute(baseParams());

      expect(mockedAxios.post).toHaveBeenCalledTimes(1);
      const [url, body] = mockedAxios.post.mock.calls[0];
      expect(url).toBe('https://cpay.test/api/cpaypayments/paymentrequest/async/transactions');

      const req = (body as { transactionRequest: Record<string, unknown> }).transactionRequest;
      expect(req.msisdn).toBe('63607190'); // +266 prefix stripped
      expect(req.amount).toBe('150.99'); // minor units -> decimal
      expect(req.extTransactionId).toMatch(/^GLNK-/);
      expect(req.checksum).toBe(
        expectedChecksum(req.extTransactionId as string, '150.99', '63607190'),
      );

      expect(result).toEqual({
        status: 'PENDING',
        pspReference: 'CPT-1',
        failureReason: null,
        rawResponse: { return: { statusCode: '200', cPayTransactionId: 'CPT-1', description: 'OK' } },
      });
    });

    it('fails without hitting the network when payer.phone/mobileNumber is missing', async () => {
      const result = await provider.execute(baseParams({ payer: {} }));

      expect(mockedAxios.post).not.toHaveBeenCalled();
      expect(result.status).toBe('FAILED');
      expect(result.failureReason).toMatch(/payer\.phone required/);
    });

    it('surfaces the PSP-reported description when C-Pay declines the request', async () => {
      mockedAxios.post.mockResolvedValue({
        data: { return: { statusCode: '400', description: 'Insufficient funds' } },
      });

      const result = await provider.execute(baseParams());

      expect(result).toEqual({
        status: 'FAILED',
        pspReference: null,
        failureReason: 'Insufficient funds',
        rawResponse: { return: { statusCode: '400', description: 'Insufficient funds' } },
      });
    });

    it('keeps gateway errors unresolved instead of declaring a failed payment', async () => {
      mockedAxios.post.mockRejectedValue({
        response: { data: { return: { Description: 'Timeout at gateway' } } },
        message: 'Request failed with status code 504',
      });

      const result = await provider.execute(baseParams());

      expect(result.status).toBe('PENDING');
      expect(result.failureReason).toContain('reconcile');
      expect(result.rawResponse).toBeNull();
    });
  });

  describe('execute — OTP-confirmed collection (DEBIT, payer.otpMedium set)', () => {
    it('hits the OTP-initiate endpoint and returns the extTransactionId as pspReference', async () => {
      mockedAxios.post.mockResolvedValue({
        data: { statusCode: '200', extTransactionId: 'GLNK-abc123' },
      });

      const result = await provider.execute(
        baseParams({ payer: { phone: '063607190', otpMedium: 'SMS' } }),
      );

      const [url, body] = mockedAxios.post.mock.calls[0];
      expect(url).toBe('https://cpay.test/api/cpaypayments/payment');
      const req = (body as { transactionRequest: Record<string, unknown> }).transactionRequest;
      expect(req.otpMedium).toBe('SMS');
      expect(req.msisdn).toBe('63607190'); // leading 0 stripped

      expect(result.status).toBe('PENDING');
      expect(result.pspReference).toBe('GLNK-abc123');
    });
  });

  describe('confirmOtp', () => {
    function confirmParams(overrides: Partial<ConfirmOtpParams> = {}): ConfirmOtpParams {
      return {
        paymentId: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
        merchantId: 'merchant-1',
        pspReference: 'GLNK-abc123',
        otp: '000000',
        amountMinor: 15099,
        currency: 'LSL',
        payer: { phone: '+26663607190' },
        pspConfig: config as unknown as Record<string, unknown>,
        ...overrides,
      };
    }

    it('includes the OTP in the checksum and reports SUCCESS on paymentSuccessful', async () => {
      mockedAxios.post.mockResolvedValue({
        data: { return: { statusCode: '0000', reasonCode: 'paymentSuccessful', cPayTransactionId: 'CPT-2' } },
      });

      const result = await provider.confirmOtp(confirmParams());

      const [url, body] = mockedAxios.post.mock.calls[0];
      expect(url).toBe('https://cpay.test/api/cpaypayments/confirm');
      const req = (body as { transactionRequest: Record<string, unknown> }).transactionRequest;
      expect(req.checksum).toBe(expectedChecksum('GLNK-abc123', '150.99', '63607190', '000000'));

      expect(result).toEqual({
        status: 'SUCCESS',
        pspReference: 'CPT-2',
        failureReason: null,
        rawResponse: { return: { statusCode: '0000', reasonCode: 'paymentSuccessful', cPayTransactionId: 'CPT-2' } },
      });
    });

    it('reports FAILED with the PSP description when the OTP is rejected', async () => {
      mockedAxios.post.mockResolvedValue({
        data: { return: { statusCode: '1001', description: 'Invalid OTP' } },
      });

      const result = await provider.confirmOtp(confirmParams());

      expect(result.status).toBe('FAILED');
      expect(result.failureReason).toBe('Invalid OTP');
      expect(result.pspReference).toBe('GLNK-abc123'); // falls back to the reference we sent
    });
  });

  describe('execute — disbursement (CREDIT)', () => {
    it('passes destinationOperator as a query param for cross-wallet payouts', async () => {
      mockedAxios.post.mockResolvedValue({
        data: { return: { statusCode: '0000', paymentRequestStatus: 'ACCEPTED', cPayTransactionId: 'CPT-3' } },
      });

      const result = await provider.execute(
        baseParams({
          direction: 'CREDIT',
          transactionType: 'B2C',
          payee: { phone: '+26663607190', walletOperator: 'mpesa' },
        }),
      );

      const [url, body, axiosOptions] = mockedAxios.post.mock.calls[0];
      expect(url).toBe('https://cpay.test/api/disbursements/wallet-topup-advance');
      // Nested twice: the single form fails with HTTP 500 in UAT.
      const inner = (body as { transactionRequest: { transactionRequest: Record<string, unknown> } }).transactionRequest.transactionRequest;
      expect(inner).toMatchObject({ clientCode: 'CLIENT-1', msisdn: '63607190', amount: '150.99' });
      expect((axiosOptions as { params: Record<string, unknown> }).params).toMatchObject({
        destinationWalletNumber: '63607190',
        destinationOperator: 'mpesa',
      });
      expect(result.status).toBe('PENDING');
      expect(result.pspReference).toBe('CPT-3');
    });

    it('fails without hitting the network when payee.phone/mobileNumber is missing', async () => {
      const result = await provider.execute(baseParams({ direction: 'CREDIT', transactionType: 'B2C', payee: {} }));

      expect(mockedAxios.post).not.toHaveBeenCalled();
      expect(result.status).toBe('FAILED');
      expect(result.failureReason).toMatch(/payee\.phone required/);
    });
  });

  describe('HTTP errors — refusals are final, unknown outcomes stay unresolved', () => {
    function httpError(status: number, data: unknown = {}) {
      return { response: { status, data }, message: `Request failed with status code ${status}` };
    }

    it.each([400, 401, 404, 424])('marks a %s refusal FAILED with the PSP reason', async (status) => {
      mockedAxios.post.mockRejectedValue(httpError(status, { Description: 'Insufficient funds', ReasonCode: 'insufficientFunds' }));

      // OTP initiate: a refusal there means no code was sent, so the payment cannot complete.
      const result = await provider.execute(baseParams({ payer: { phone: '+26663607190', otpMedium: 'sms' } }));

      expect(result).toEqual({
        status: 'FAILED',
        pspReference: null,
        failureReason: 'Insufficient funds (insufficientFunds)',
        rawResponse: { Description: 'Insufficient funds', ReasonCode: 'insufficientFunds' },
      });
    });

    it('falls back to the HTTP status when a refusal has no body', async () => {
      mockedAxios.post.mockRejectedValue(httpError(400, ''));

      const result = await provider.execute(baseParams({ payer: { phone: '+26663607190', otpMedium: 'sms' } }));

      expect(result.status).toBe('FAILED');
      expect(result.failureReason).toBe('C-Pay OTP initiate rejected (HTTP 400)');
    });

    it.each([408, 409, 429, 500, 503])('keeps a %s unresolved for reconciliation', async (status) => {
      mockedAxios.post.mockRejectedValue(httpError(status, { Description: 'whatever' }));

      const result = await provider.execute(baseParams());

      expect(result.status).toBe('PENDING');
      expect(result.failureReason).toContain('reconcile');
    });

    it('keeps a network failure with no response unresolved', async () => {
      mockedAxios.post.mockRejectedValue(new Error('socket hang up'));

      expect((await provider.execute(baseParams())).status).toBe('PENDING');
    });

    it('marks an expired-OTP confirm FAILED and keeps the reference', async () => {
      mockedAxios.post.mockRejectedValue(httpError(425, { return: { description: 'OTP expired', reasonCode: 'otpExpired' } }));

      const result = await provider.confirmOtp({
        paymentId: 'p-1', merchantId: 'merchant-1', pspReference: 'GLNK-abc123', otp: '123456',
        amountMinor: 5000, currency: 'LSL', payer: { phone: '63607190' },
        pspConfig: config as unknown as Record<string, unknown>,
      });

      expect(result.status).toBe('FAILED');
      expect(result.pspReference).toBe('GLNK-abc123');
      expect(result.failureReason).toBe('OTP expired (otpExpired)');
    });

    it('keeps a USSD-push 424 unresolved: the request can stay open and be paid by dialling', async () => {
      mockedAxios.post.mockRejectedValue(httpError(424, { StatusCode: '424', Description: 'Unable to send the USSD push at the moment. Please try again later!' }));

      const result = await provider.execute(baseParams());

      expect(result.status).toBe('PENDING');
      expect(result.pspReference).toBe('GLNK-a1b2c3d4e5f67890');
      expect(result.failureReason).toContain('reconcile');
    });

    it('still fails an OTP-initiate 424 (no code was sent, so it cannot be completed)', async () => {
      mockedAxios.post.mockRejectedValue(httpError(424, { return: { StatusCode: '424', Description: 'Unable to send the OTP at the moment.', ReasonCode: 'otpFailed' } }));

      const result = await provider.execute(baseParams({ payer: { phone: '63607190', otpMedium: 'email' } }));

      expect(result.status).toBe('FAILED');
      expect(result.failureReason).toBe('Unable to send the OTP at the moment. (otpFailed)');
    });

    it('keeps a disbursement 424 unresolved: on payouts it means an external service was unavailable', async () => {
      mockedAxios.post.mockRejectedValue(httpError(424, { return: { Description: 'Destination operator unavailable' } }));

      const result = await provider.execute(baseParams({
        direction: 'CREDIT', transactionType: 'B2C', payer: {}, payee: { phone: '63607190', walletOperator: 'mpesa' },
      }));

      expect(result.status).toBe('PENDING');
      expect(result.failureReason).toContain('reconcile');
    });

    it('reports the field message from a validation (ProblemDetails) refusal', async () => {
      mockedAxios.post.mockRejectedValue(httpError(400, {
        title: 'One or more validation errors occurred.', status: 400,
        errors: { 'transactionRequest.shortDescription': ["The field shortDescription must be a string or array type with a maximum length of '20'."] },
      }));

      const result = await provider.execute(baseParams());

      expect(result.status).toBe('FAILED');
      expect(result.failureReason).toBe("The field shortDescription must be a string or array type with a maximum length of '20'.");
    });

    it('marks a refused disbursement FAILED', async () => {
      mockedAxios.post.mockRejectedValue(httpError(400, { Description: 'Unsupported destination operator' }));

      const result = await provider.execute(baseParams({
        direction: 'CREDIT', transactionType: 'B2C', payer: {}, payee: { phone: '63607190', walletOperator: 'xyz' },
      }));

      expect(result.status).toBe('FAILED');
      expect(result.failureReason).toBe('Unsupported destination operator');
    });
  });

  describe('getStatus', () => {
    // pspReference is C-Pay's own id here, as saved after a USSD push; the lookup must use ours.
    const statusParams = { paymentId: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890', merchantId: 'merchant-1', pspReference: '8842301455', pspConfig: config as unknown as Record<string, unknown> };

    it('queries the Lesotho date the request was sent, not the day of the check', async () => {
      mockedAxios.get.mockResolvedValue({ data: { paymentRequestStatus: 'processed' } });

      // 22:30 UTC on 2 Dec is 00:30 on 3 Dec in Maseru (UTC+2).
      const result = await provider.getStatus({ ...statusParams, initiatedAt: new Date('2026-12-02T22:30:00Z') });

      expect(mockedAxios.get.mock.calls[0][1]?.params).toEqual({ requestReference: 'GLNK-a1b2c3d4e5f67890', dateTime: '2026-12-03' });
      expect(result.status).toBe('SUCCESS');
    });

    it('uses the request date even when checked days later', async () => {
      mockedAxios.get.mockResolvedValue({ data: { paymentRequestStatus: 'expired' } });

      await provider.getStatus({ ...statusParams, initiatedAt: new Date('2026-11-28T08:00:00Z') });

      expect(mockedAxios.get.mock.calls[0][1]?.params.dateTime).toBe('2026-11-28');
    });

    it('reads the documented response wrapped in `return` with PascalCase fields', async () => {
      mockedAxios.get.mockResolvedValue({ data: { return: { StatusCode: '200', Description: 'Payment denied by customer', ExtTransactionId: 'GLNK-a1b2c3d4e5f67890', PaymentRequestStatus: 'DENIED' } } });

      const result = await provider.getStatus({ ...statusParams, initiatedAt: new Date('2026-12-03T08:00:00Z') });

      expect(result.status).toBe('FAILED');
      expect(result.failureReason).toBe('Payment denied by customer');
      expect(result.pspReference).toBe('8842301455');
    });
  });

  describe('refund', () => {
    it('always fails — C-Pay refunds are not supported via API', async () => {
      const result = await provider.refund({} as never);
      expect(result.status).toBe('FAILED');
      expect(result.failureReason).toMatch(/C-Pay merchant portal/);
    });
  });

  describe('resolveStatus', () => {
    it.each([
      ['processed', 'SUCCESS'],
      ['success', 'SUCCESS'],
      ['denied', 'FAILED'],
      ['cancelled', 'FAILED'],
      ['reversed', 'FAILED'],
      ['pending', 'PENDING'],
      ['', 'PENDING'],
      ['some-unknown-status', 'PENDING'],
    ])('maps %s -> %s', (input, expected) => {
      expect(provider.resolveStatus(input)).toBe(expected);
    });
  });
});
