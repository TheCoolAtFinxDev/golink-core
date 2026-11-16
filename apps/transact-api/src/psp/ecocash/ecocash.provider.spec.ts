import axios from 'axios';
import { EcocashPaymentProvider } from './ecocash.provider';
import type { PspSessionCacheService } from '../psp-session-cache.service';
import type { ExecuteParams, GetStatusParams } from '../payment-provider.interface';
import type { EcocashConfig } from './ecocash.types';

jest.mock('axios');
const mockedAxios = axios as jest.Mocked<typeof axios>;

const config: EcocashConfig = {
  username: 'user',
  password: 'secret',
  merchantCode: '35431',
  baseUrl: 'https://ecocash.test/etl/uat/ecoussd',
};

const sessionCache = {
  getToken: jest.fn(),
  invalidate: jest.fn().mockResolvedValue(undefined),
};

function baseParams(overrides: Partial<ExecuteParams> = {}): ExecuteParams {
  return {
    paymentId: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
    merchantId: 'merchant-1',
    direction: 'DEBIT',
    transactionType: 'C2B',
    amountMinor: 100,
    currency: 'LSL',
    payer: { phone: '+266 5800 1234' },
    payee: {},
    merchantReference: 'ref-1',
    pspConfig: config as unknown as Record<string, unknown>,
    ...overrides,
  };
}

function httpError(status: number, data?: unknown) {
  return Object.assign(new Error(`Request failed with status code ${status}`), { response: { status, data } });
}

describe('EcocashPaymentProvider', () => {
  let provider: EcocashPaymentProvider;

  beforeEach(() => {
    jest.clearAllMocks();
    sessionCache.getToken.mockResolvedValue('jwt-1');
    provider = new EcocashPaymentProvider(sessionCache as unknown as PspSessionCacheService);
  });

  it('declares collection (C2B) only', () => {
    expect([...provider.capabilities]).toEqual(['C2B']);
  });

  describe('authentication', () => {
    it('logs in with configured credentials and caches the JWT until expiry_date', async () => {
      sessionCache.getToken.mockImplementation((_m: string, _r: string, refresh: () => Promise<unknown>) =>
        refresh().then(r => (r as { token: string }).token));
      mockedAxios.post
        .mockResolvedValueOnce({ data: { token: 'jwt-2', expiry_date: '2026-10-13T12:00:00Z' } })
        .mockResolvedValueOnce({ data: { message: 'Request sent' } });

      await provider.execute(baseParams());

      expect(mockedAxios.post.mock.calls[0][0]).toBe(`${config.baseUrl}/auth/login`);
      expect(mockedAxios.post.mock.calls[0][1]).toEqual({ username: 'user', password: 'secret' });
      expect((mockedAxios.post.mock.calls[1][2] as { headers: Record<string, string> }).headers['Authorization']).toBe('Bearer jwt-2');
      const refresh = sessionCache.getToken.mock.calls[0][2] as () => Promise<{ expiresAt: Date }>;
      mockedAxios.post.mockResolvedValueOnce({ data: { token: 'jwt-3', expiry_date: '2026-10-13T12:00:00Z' } });
      expect((await refresh()).expiresAt.toISOString()).toBe('2026-10-13T12:00:00.000Z');
    });

    it('a login failure is FAILED and no payment request is sent', async () => {
      sessionCache.getToken.mockRejectedValue(new Error('EcoCash auth failed: bad credentials'));
      const result = await provider.execute(baseParams());
      expect(result).toMatchObject({ status: 'FAILED', pspReference: null });
      expect(mockedAxios.post).not.toHaveBeenCalled();
    });

    it('a 401 on pay-merchant invalidates the cached JWT and leaves the payment unresolved', async () => {
      mockedAxios.post.mockRejectedValue(httpError(401, { message: 'Unauthorized' }));
      const result = await provider.execute(baseParams());
      expect(sessionCache.invalidate).toHaveBeenCalledWith('merchant-1', 'ECOCASH');
      expect(result.status).toBe('PENDING');
    });
  });

  describe('pay-merchant request contract', () => {
    it('sends msisdn, short_code, decimal amount and a GLNK request_id', async () => {
      mockedAxios.post.mockResolvedValue({ data: { message: 'Request sent' } });
      await provider.execute(baseParams({ amountMinor: 12345 }));
      const [url, body] = mockedAxios.post.mock.calls[0];
      expect(url).toBe(`${config.baseUrl}/pay-merchant`);
      expect(body).toEqual({ msisdn: '26658001234', short_code: '35431', amount: '123.45', request_id: 'GLNK-A1B2C3D4' });
    });

    it.each([['58001234', '26658001234'], ['26658001234', '26658001234'], ['+266-5800-1234', '26658001234']])(
      'normalizes %s to %s', async (raw, expected) => {
        mockedAxios.post.mockResolvedValue({ data: {} });
        await provider.execute(baseParams({ payer: { phone: raw } }));
        expect((mockedAxios.post.mock.calls[0][1] as { msisdn: string }).msisdn).toBe(expected);
      });

    it('accepts payer.mobileNumber', async () => {
      mockedAxios.post.mockResolvedValue({ data: {} });
      await provider.execute(baseParams({ payer: { mobileNumber: '58001234' } }));
      expect(mockedAxios.post).toHaveBeenCalledTimes(1);
    });

    it('fails locally without a payer phone', async () => {
      expect((await provider.execute(baseParams({ payer: {} }))).status).toBe('FAILED');
      expect(mockedAxios.post).not.toHaveBeenCalled();
    });
  });

  describe('pay-merchant result interpretation', () => {
    it('prefers the EcoCash transaction_id as the reference', async () => {
      mockedAxios.post.mockResolvedValue({ data: { message: 'Request sent', extra_data: { transaction: { transaction_id: 'ECO-9' } } } });
      expect(await provider.execute(baseParams())).toMatchObject({ status: 'PENDING', pspReference: 'ECO-9' });
    });

    it('falls back to our request_id so the status check can find it', async () => {
      mockedAxios.post.mockResolvedValue({ data: { message: 'USSD push sent' } });
      expect(await provider.execute(baseParams())).toMatchObject({ status: 'PENDING', pspReference: 'GLNK-A1B2C3D4' });
    });

    it.each(['Transaction successful', 'Payment Success'])('"%s" is SUCCESS', async (message) => {
      mockedAxios.post.mockResolvedValue({ data: { message } });
      expect((await provider.execute(baseParams())).status).toBe('SUCCESS');
    });

    it.each(['Transaction unsuccessful', 'Payment not successful', 'Successfully failed', 'Payment declined', 'Insufficient funds', 'Cancelled by user'])(
      '"%s" is never SUCCESS', async (message) => {
        mockedAxios.post.mockResolvedValue({ data: { message } });
        expect((await provider.execute(baseParams())).status).toBe('PENDING');
      });

    it.each([
      ['timeout', new Error('timeout of 30000ms exceeded')],
      ['HTTP 500', httpError(500, { message: 'Internal error' })],
      ['HTTP 400', httpError(400, { status: 400, message: 'Invalid msisdn', field: 'msisdn' })],
    ])('%s is unresolved rather than FAILED', async (_label, err) => {
      mockedAxios.post.mockRejectedValue(err);
      expect(await provider.execute(baseParams())).toMatchObject({ status: 'PENDING', pspReference: null });
    });
  });

  describe('getStatus', () => {
    const statusParams: GetStatusParams = { paymentId: 'p1', merchantId: 'merchant-1', pspReference: 'GLNK-A1B2C3D4', pspConfig: config as unknown as Record<string, unknown> };

    it('checks /check/transaction/{reference} with the JWT', async () => {
      mockedAxios.get.mockResolvedValue({ data: { code: 0 } });
      await provider.getStatus(statusParams);
      const [url, opts] = mockedAxios.get.mock.calls[0];
      expect(url).toBe(`${config.baseUrl}/check/transaction/GLNK-A1B2C3D4`);
      expect((opts as { headers: Record<string, string> }).headers['Authorization']).toBe('Bearer jwt-1');
    });

    it.each([[0, 'SUCCESS'], ['0', 'SUCCESS'], [1, 'PENDING'], ['', 'PENDING'], [undefined, 'PENDING']])(
      'code %p → %s', async (code, expected) => {
        mockedAxios.get.mockResolvedValue({ data: { code, message: 'x' } });
        expect((await provider.getStatus(statusParams)).status).toBe(expected);
      });

    it.each([
      ['HTTP 404', () => mockedAxios.get.mockRejectedValue(httpError(404))],
      ['auth failure', () => sessionCache.getToken.mockRejectedValue(new Error('down'))],
    ])('%s stays PENDING', async (_label, arrange) => {
      arrange();
      expect((await provider.getStatus(statusParams)).status).toBe('PENDING');
    });

    it('without a reference does not call EcoCash', async () => {
      expect((await provider.getStatus({ ...statusParams, pspReference: '' })).status).toBe('PENDING');
      expect(mockedAxios.get).not.toHaveBeenCalled();
    });
  });

  it('refund is explicitly unsupported', async () => {
    const result = await provider.refund({ paymentId: 'p', merchantId: 'm', originalPspReference: 'r', amountMinor: 1, currency: 'LSL', merchantReference: 'x', pspConfig: {} });
    expect(result.status).toBe('FAILED');
    expect(mockedAxios.post).not.toHaveBeenCalled();
  });
});
