import axios from 'axios';
import { IveriPaymentProvider } from './iveri.provider';
import type { ExecuteParams, RefundParams } from '../payment-provider.interface';
import type { IveriConfig } from './iveri.types';

jest.mock('axios');
const mockedAxios = axios as jest.Mocked<typeof axios>;

const config: IveriConfig = {
  certId: 'CERT-1',
  appIdCit: 'APP-CIT',
  appIdMit: 'APP-MIT',
  merchantProfileId: 'PROFILE-1',
  mode: 'Test',
  url: 'https://portal.iveri.test/Execute',
};

const PAN = '4242424242424242';

function baseParams(overrides: Partial<ExecuteParams> = {}): ExecuteParams {
  return {
    paymentId: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
    merchantId: 'merchant-1',
    direction: 'DEBIT',
    transactionType: 'CARD_CIT',
    amountMinor: 15099,
    currency: 'LSL',
    payer: {},
    payee: {},
    merchantReference: 'ORDER-1',
    pspConfig: config as unknown as Record<string, unknown>,
    cardData: { pan: PAN, expiryMMYY: '1228' },
    ...overrides,
  };
}

function iveriResult(code: string | number, status: string | number, description = '', index = 'IDX-1') {
  return { data: { Transaction: { Result: { Code: code, Status: status, Description: description }, TransactionIndex: index } } };
}

function sentTransaction(): Record<string, unknown> {
  return (mockedAxios.post.mock.calls[0][1] as { Transaction: Record<string, unknown> }).Transaction;
}

describe('IveriPaymentProvider', () => {
  let provider: IveriPaymentProvider;

  beforeEach(() => {
    jest.clearAllMocks();
    provider = new IveriPaymentProvider();
  });

  describe('CIT request contract', () => {
    it('sends a Debit in ZAR cents for LSL with the CIT application ID', async () => {
      mockedAxios.post.mockResolvedValue(iveriResult(0, 0));
      await provider.execute(baseParams());
      const [url, body] = mockedAxios.post.mock.calls[0];
      expect(url).toBe(config.url);
      expect(body).toMatchObject({ Version: '2.0', CertificateID: 'CERT-1', ProductType: 'Enterprise', Direction: 'Request' });
      expect(sentTransaction()).toMatchObject({
        ApplicationID: 'APP-CIT', Command: 'Debit', Mode: 'Test', Currency: 'ZAR', Amount: '15099',
        PAN, ExpiryDate: '1228', MerchantReference: 'ORDER-1', CardHolderPresence: 'CIT, COF, SecureChannel',
      });
    });

    it('carries 3DS authentication data', async () => {
      mockedAxios.post.mockResolvedValue(iveriResult(0, 0));
      await provider.execute(baseParams({ cardData: { pan: PAN, expiryMMYY: '1228', threeDs: { eci: '05', cavv: 'CAVV', authenticationId: 'AUTH', transactionId: 'DS-1', protocolVersion: '2.2.0' } } }));
      expect(sentTransaction()).toMatchObject({
        CardHolderPresence: 'CIT, COF, ThreeDSecure', ElectronicCommerceIndicator: '05',
        CardHolderAuthenticationData: 'CAVV', CardHolderAuthenticationID: 'AUTH',
        ThreeDSecure_DSTransID: 'DS-1', ThreeDSecure_ProtocolVersion: '2.2.0',
      });
    });

    it('never logs the PAN', async () => {
      const logSpy = jest.spyOn((provider as unknown as { logger: { log: (m: string) => void } }).logger, 'log').mockImplementation(() => undefined);
      mockedAxios.post.mockResolvedValue(iveriResult(0, 0));
      await provider.execute(baseParams());
      expect(logSpy).toHaveBeenCalled();
      for (const [msg] of logSpy.mock.calls) expect(String(msg)).not.toContain(PAN);
    });

    it('passes other currencies through unchanged', async () => {
      mockedAxios.post.mockResolvedValue(iveriResult(0, 0));
      await provider.execute(baseParams({ currency: 'USD' }));
      expect(sentTransaction()['Currency']).toBe('USD');
    });
  });

  describe('MIT (stored card) request contract', () => {
    it('uses the MIT application ID, TransactionIndex and merchant profile, without a full PAN', async () => {
      mockedAxios.post.mockResolvedValue(iveriResult(0, 0));
      await provider.execute(baseParams({
        transactionType: 'CARD_MIT', cardData: undefined,
        storedToken: { transactionIndex: 'IDX-ORIG', maskedPan: '424242******4242', expiryMMYY: '1228' },
      }));
      expect(sentTransaction()).toMatchObject({
        ApplicationID: 'APP-MIT', TransactionIndex: 'IDX-ORIG', PANFormat: 'TransactionIndex',
        MerchantProfileID: 'PROFILE-1', CardHolderPresence: 'MIT, COF, Recurring, SecureChannel', PAN: '424242******4242',
      });
    });

    it('CIT without card data throws before contacting iVeri', async () => {
      await expect(provider.execute(baseParams({ cardData: undefined }))).rejects.toThrow('cardData required');
      expect(mockedAxios.post).not.toHaveBeenCalled();
    });
  });

  describe('result interpretation', () => {
    it('Code 0 / Status 0 is SUCCESS with the TransactionIndex as reference', async () => {
      mockedAxios.post.mockResolvedValue(iveriResult('0', '0', 'Approved', 'IDX-9'));
      expect(await provider.execute(baseParams())).toMatchObject({ status: 'SUCCESS', pspReference: 'IDX-9', failureReason: null });
    });

    it('a bank decline is FAILED with the bank-specific customer message', async () => {
      mockedAxios.post.mockResolvedValue(iveriResult(4, -1, 'Denied [Insufficient Funds]'));
      const result = await provider.execute(baseParams());
      expect(result.status).toBe('FAILED');
      expect(result.failureReason).toBeTruthy();
      expect(result.failureReason).not.toContain('[');
    });

    it('an unknown code with unreadable description falls back to the generic message', async () => {
      mockedAxios.post.mockResolvedValue(iveriResult(9999, -1, '[internal] x'));
      const result = await provider.execute(baseParams());
      expect(result.status).toBe('FAILED');
      expect(result.failureReason).toBeTruthy();
    });

    it('Code 0 with a non-zero Status is not a success', async () => {
      mockedAxios.post.mockResolvedValue(iveriResult(0, -1, 'Error'));
      expect((await provider.execute(baseParams())).status).toBe('FAILED');
    });

    it('"debit already successful" is unresolved, not a decline of a completed charge', async () => {
      mockedAxios.post.mockResolvedValue(iveriResult(255, -1, 'Debit already successful', 'IDX-ORIG'));
      const result = await provider.execute(baseParams());
      expect(result.status).toBe('PENDING');
      expect(result.pspReference).toBe('IDX-ORIG');
    });

    it.each([
      ['timeout', new Error('timeout of 60000ms exceeded')],
      ['HTTP 502', Object.assign(new Error('502'), { response: { status: 502, data: 'Bad gateway' } })],
    ])('%s is unresolved', async (_label, err) => {
      mockedAxios.post.mockRejectedValue(err);
      expect(await provider.execute(baseParams())).toMatchObject({ status: 'PENDING', pspReference: null });
    });
  });

  describe('refund', () => {
    const refundParams: RefundParams = {
      paymentId: 'r1', merchantId: 'merchant-1', originalPspReference: 'IDX-ORIG', amountMinor: 500,
      currency: 'LSL', merchantReference: 'REFUND-1', pspConfig: config as unknown as Record<string, unknown>,
    };

    it('sends a Credit against the original TransactionIndex', async () => {
      mockedAxios.post.mockResolvedValue(iveriResult(0, 0, 'Approved', 'IDX-R'));
      const result = await provider.refund(refundParams);
      expect(sentTransaction()).toMatchObject({ Command: 'Credit', TransactionIndex: 'IDX-ORIG', Amount: '500', Currency: 'ZAR', ApplicationID: 'APP-CIT' });
      expect(result).toMatchObject({ status: 'SUCCESS', pspReference: 'IDX-R' });
    });

    it('a refund timeout is unresolved', async () => {
      mockedAxios.post.mockRejectedValue(new Error('timeout'));
      expect((await provider.refund(refundParams)).status).toBe('PENDING');
    });
  });

  it('getStatus never reports a card payment as FAILED (no lookup available)', async () => {
    const result = await provider.getStatus({ paymentId: 'p', merchantId: 'm', pspReference: 'IDX-1', pspConfig: {} });
    expect(result).toMatchObject({ status: 'PENDING', pspReference: 'IDX-1' });
    expect(mockedAxios.post).not.toHaveBeenCalled();
  });
});
