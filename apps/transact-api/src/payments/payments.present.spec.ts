import { PaymentsService } from './payments.service';

// Older execution rows saved the merchant's PSP config (credentials included) in requestPayload.
// No payment read API may return it.
describe('PaymentsService — payment reads never expose stored request payloads', () => {
  const execution = {
    id: 'e1',
    attempt: 1,
    pspReference: 'GLNK-abc',
    requestPayload: { pspConfig: { apiKey: 'live-key', clientSecret: 'live-secret' }, paymentId: 'p1' },
    responsePayload: { statusCode: '200', accessToken: 'provider-token' },
  };
  const payment = { id: 'p1', merchantId: 'm1', status: 'PROCESSING', executions: [execution], splits: [] };

  function setup() {
    const prisma = {
      paymentInstruction: {
        findMany: jest.fn().mockResolvedValue([payment]),
        findFirst: jest.fn().mockResolvedValue(payment),
      },
    };
    const service = new PaymentsService(prisma as never, {} as never, {} as never, {} as never);
    return { service };
  }

  function expectClean(result: { executions: Record<string, unknown>[] }) {
    const text = JSON.stringify(result);
    expect(text).not.toMatch(/live-key|live-secret|provider-token/);
    expect(result.executions[0]).not.toHaveProperty('requestPayload');
    expect(result.executions[0]).toMatchObject({ id: 'e1', pspReference: 'GLNK-abc', responsePayload: { statusCode: '200' } });
  }

  it('merchant list', async () => {
    const [first] = await setup().service.findAll('m1');
    expectClean(first);
  });

  it('merchant detail', async () => {
    expectClean(await setup().service.findOne('p1', 'm1'));
  });

  it('admin list', async () => {
    const [first] = await setup().service.findAllAdmin({});
    expectClean(first);
  });
});
