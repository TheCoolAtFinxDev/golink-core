import { QueryApiBillProvider } from './query-api.provider';

describe('QueryApiBillProvider', () => {
  let provider: QueryApiBillProvider;
  let fetchMock: jest.Mock;

  beforeEach(() => {
    provider = new QueryApiBillProvider();
    fetchMock = jest.fn();
    (global as unknown as { fetch: jest.Mock }).fetch = fetchMock;
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('declares the QUERY_API method', () => {
    expect(provider.method).toBe('QUERY_API');
  });

  it('fails without calling the network when baseUrl is missing from config', async () => {
    const result = await provider.queryBill({ billerId: 'biller-1', config: {} });

    expect(fetchMock).not.toHaveBeenCalled();
    expect(result.found).toBe(false);
    expect(result.failureReason).toMatch(/missing baseUrl/);
  });

  it('builds the request URL from baseUrl + queryPath, passing customerRef/externalBillId as query params', async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      json: async () => ({ bills: [{ externalBillId: 'BILL-1', amount: 15099, currency: 'LSL' }] }),
    });

    await provider.queryBill({
      billerId: 'biller-1',
      customerRef: '0555000111',
      externalBillId: 'BILL-1',
      config: { baseUrl: 'https://biller.example.com/', queryPath: '/v1/bills' },
    });

    const [url, options] = fetchMock.mock.calls[0];
    expect(url).toContain('https://biller.example.com/v1/bills?');
    expect(url).toContain('customerRef=0555000111');
    expect(url).toContain('externalBillId=BILL-1');
    expect(options.method).toBe('GET');
  });

  it('sends a Bearer Authorization header when authMethod is BEARER', async () => {
    fetchMock.mockResolvedValue({ ok: true, json: async () => ({ bills: [] }) });

    await provider.queryBill({
      billerId: 'biller-1',
      config: { baseUrl: 'https://biller.example.com', authMethod: 'BEARER', authToken: 'tok-123' },
    });

    const [, options] = fetchMock.mock.calls[0];
    expect(options.headers['Authorization']).toBe('Bearer tok-123');
  });

  it('sends a Basic Authorization header when authMethod is BASIC', async () => {
    fetchMock.mockResolvedValue({ ok: true, json: async () => ({ bills: [] }) });

    await provider.queryBill({
      billerId: 'biller-1',
      config: { baseUrl: 'https://biller.example.com', authMethod: 'BASIC', username: 'u', password: 'p' },
    });

    const [, options] = fetchMock.mock.calls[0];
    expect(options.headers['Authorization']).toBe(`Basic ${Buffer.from('u:p').toString('base64')}`);
  });

  it('parses a { bills: [...] } response shape and filters out malformed entries', async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      json: async () => ({
        bills: [
          { externalBillId: 'BILL-1', amount: 15099, currency: 'LSL', description: 'Electricity', customerId: 'cust-1' },
          { externalBillId: 'BILL-2' }, // missing amount/currency — should be dropped
        ],
      }),
    });

    const result = await provider.queryBill({ billerId: 'biller-1', config: { baseUrl: 'https://biller.example.com' } });

    expect(result.found).toBe(true);
    expect(result.bills).toEqual([
      { externalBillId: 'BILL-1', amount: 15099, currency: 'LSL', description: 'Electricity', customerId: 'cust-1' },
    ]);
  });

  it('parses a bare array response shape', async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      json: async () => [{ externalBillId: 'BILL-3', amount: 5000, currency: 'LSL' }],
    });

    const result = await provider.queryBill({ billerId: 'biller-1', config: { baseUrl: 'https://biller.example.com' } });

    expect(result.found).toBe(true);
    expect(result.bills).toEqual([{ externalBillId: 'BILL-3', amount: 5000, currency: 'LSL', description: undefined, customerId: undefined }]);
  });

  it('parses a single bare bill object response shape', async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      json: async () => ({ externalBillId: 'BILL-4', amount: 7500, currency: 'LSL' }),
    });

    const result = await provider.queryBill({ billerId: 'biller-1', config: { baseUrl: 'https://biller.example.com' } });

    expect(result.found).toBe(true);
    expect(result.bills[0].externalBillId).toBe('BILL-4');
  });

  it('reports found: false with no bills when the biller has nothing for this customer', async () => {
    fetchMock.mockResolvedValue({ ok: true, json: async () => ({ bills: [] }) });

    const result = await provider.queryBill({ billerId: 'biller-1', config: { baseUrl: 'https://biller.example.com' } });

    expect(result.found).toBe(false);
    expect(result.bills).toEqual([]);
  });

  it('fails with the HTTP status when the biller API returns a non-2xx response', async () => {
    fetchMock.mockResolvedValue({ ok: false, status: 404, json: async () => ({ error: 'not found' }) });

    const result = await provider.queryBill({ billerId: 'biller-1', config: { baseUrl: 'https://biller.example.com' } });

    expect(result.found).toBe(false);
    expect(result.failureReason).toMatch(/404/);
  });

  it('fails gracefully when the fetch call itself throws (network error)', async () => {
    fetchMock.mockRejectedValue(new Error('ECONNREFUSED'));

    const result = await provider.queryBill({ billerId: 'biller-1', config: { baseUrl: 'https://biller.example.com' } });

    expect(result.found).toBe(false);
    expect(result.failureReason).toBe('ECONNREFUSED');
  });
});
