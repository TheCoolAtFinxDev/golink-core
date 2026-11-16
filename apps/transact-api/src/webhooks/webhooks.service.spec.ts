import { NotFoundException, UnprocessableEntityException } from '@nestjs/common';
import { createHmac } from 'node:crypto';
import axios from 'axios';
import { MAX_ATTEMPTS, RETRY_DELAYS_MS, WebhooksService, signWebhookLegacy, signWebhookV2 } from './webhooks.service';

jest.mock('axios', () => {
  const actual = jest.requireActual('axios');
  return {
    __esModule: true,
    default: { ...actual.default, post: jest.fn(), isAxiosError: actual.default.isAxiosError },
  };
});
const post = axios.post as jest.Mock;

function makePrisma() {
  return {
    webhookEndpoint: { create: jest.fn(), findMany: jest.fn(), findFirst: jest.fn(), update: jest.fn() },
    webhookEvent: {
      createManyAndReturn: jest.fn(),
      findUnique: jest.fn(),
      update: jest.fn(),
      updateMany: jest.fn(),
      findMany: jest.fn(),
      count: jest.fn(),
    },
    paymentInstruction: { findUnique: jest.fn() },
    $executeRaw: jest.fn(),
    $queryRaw: jest.fn(),
  };
}

const flush = () => new Promise((r) => setImmediate(r));

describe('webhook signatures', () => {
  it('V2 signs "<t>.<body>" so the timestamp is covered', () => {
    const body = '{"id":"evt_1"}';
    const expected = createHmac('sha256', 'whsec_x').update(`1700000000.${body}`).digest('hex');
    expect(signWebhookV2('whsec_x', body, 1700000000)).toBe(`t=1700000000,v1=${expected}`);
  });

  it('keeps the legacy sha256= format unchanged', () => {
    const expected = createHmac('sha256', 'whsec_x').update('{}').digest('hex');
    expect(signWebhookLegacy('whsec_x', '{}')).toBe(`sha256=${expected}`);
  });
});

describe('WebhooksService', () => {
  let prisma: ReturnType<typeof makePrisma>;
  let service: WebhooksService;

  beforeEach(() => {
    prisma = makePrisma();
    service = new WebhooksService(prisma as never);
    post.mockReset();
    delete process.env['WEBHOOK_ALLOW_PRIVATE_TARGETS'];
  });

  describe('register', () => {
    it.each(['http://8.8.8.8/hook', 'https://127.0.0.1/hook', 'https://10.0.0.5/hook', 'https://169.254.169.254/x'])(
      'refuses %s',
      async (url) => {
        await expect(service.register('m1', url, ['payment.succeeded'])).rejects.toThrow(UnprocessableEntityException);
        expect(prisma.webhookEndpoint.create).not.toHaveBeenCalled();
      },
    );

    it('accepts the documented "*" subscription', async () => {
      prisma.webhookEndpoint.create.mockImplementation(({ data }) => ({ id: 'ep1', ...data }));
      await expect(service.register('m1', 'https://8.8.8.8/hook', ['*'])).resolves.toMatchObject({ events: ['*'] });
    });

    it('still rejects unknown event types', async () => {
      await expect(service.register('m1', 'https://8.8.8.8/hook', ['payment.exploded'])).rejects.toThrow(/Unknown event/);
    });

    it('accepts a public https URL and returns the secret once', async () => {
      prisma.webhookEndpoint.create.mockImplementation(({ data }) => ({ id: 'ep1', ...data }));
      const res = await service.register('m1', 'https://8.8.8.8/hook', ['payment.succeeded']);
      expect(res.secret).toMatch(/^whsec_/);
    });
  });

  describe('dispatch', () => {
    beforeEach(() => {
      prisma.paymentInstruction.findUnique.mockResolvedValue({
        id: 'p1',
        merchantId: 'm1',
        amount: 10,
        status: 'SUCCEEDED',
        splits: [],
      });
      prisma.webhookEndpoint.findMany.mockResolvedValue([{ id: 'ep1' }]);
      prisma.webhookEvent.createManyAndReturn.mockResolvedValue([{ id: 'ev1' }]);
    });

    it('does not send when another worker already claimed the event', async () => {
      prisma.$executeRaw.mockResolvedValue(0);
      await service.dispatch('p1', 'payment.succeeded');
      await flush();
      expect(post).not.toHaveBeenCalled();
    });

    it('sends once claimed, with both signature headers and no redirects', async () => {
      process.env['WEBHOOK_ALLOW_PRIVATE_TARGETS'] = 'true';
      prisma.$executeRaw.mockResolvedValue(1);
      prisma.webhookEvent.findUnique.mockResolvedValue({
        id: 'ev1',
        status: 'PENDING',
        attempts: 0,
        eventType: 'payment.succeeded',
        payload: { id: 'evt_p1' },
        endpoint: { url: 'http://localhost:9/hook', secret: 'whsec_x', isActive: true },
      });
      post.mockResolvedValue({ status: 200 });

      await service.dispatch('p1', 'payment.succeeded');
      await flush();
      await flush();

      expect(post).toHaveBeenCalledTimes(1);
      const [, body, config] = post.mock.calls[0];
      expect(config.maxRedirects).toBe(0);
      expect(config.headers['X-Golink-Signature']).toBe(signWebhookLegacy('whsec_x', body));
      expect(config.headers['X-Golink-Signature-V2']).toMatch(/^t=\d+,v1=[0-9a-f]{64}$/);
      expect(prisma.webhookEvent.update.mock.calls[0][0].data).toMatchObject({
        status: 'DELIVERED',
        attempts: 1,
        lastStatusCode: 200,
      });
    });
  });

  describe('send', () => {
    const pending = (over = {}) => ({
      id: 'ev1',
      status: 'PENDING',
      attempts: 0,
      eventType: 'payment.failed',
      payload: {},
      endpoint: { url: 'https://8.8.8.8/hook', secret: 'whsec_x', isActive: true },
      ...over,
    });

    it('skips an event that is no longer pending', async () => {
      prisma.webhookEvent.findUnique.mockResolvedValue(pending({ status: 'DELIVERED' }));
      await service.send('ev1');
      expect(post).not.toHaveBeenCalled();
    });

    it('records the HTTP status and schedules a retry on failure', async () => {
      prisma.webhookEvent.findUnique.mockResolvedValue(pending());
      post.mockRejectedValue(
        Object.assign(new Error('Request failed'), { isAxiosError: true, response: { status: 503 } }),
      );
      const before = Date.now();
      await service.send('ev1');
      const { data } = prisma.webhookEvent.update.mock.calls[0][0];
      expect(data).toMatchObject({ status: 'PENDING', attempts: 1, lastStatusCode: 503, lastError: 'HTTP 503' });
      expect(data.nextRetryAt.getTime()).toBeGreaterThanOrEqual(before + RETRY_DELAYS_MS[0]);
    });

    it('fails permanently on the last attempt', async () => {
      prisma.webhookEvent.findUnique.mockResolvedValue(pending({ attempts: MAX_ATTEMPTS - 1 }));
      post.mockRejectedValue(new Error('ECONNREFUSED'));
      await service.send('ev1');
      expect(prisma.webhookEvent.update.mock.calls[0][0].data).toMatchObject({ status: 'FAILED', nextRetryAt: null });
    });

    it('never contacts a URL that now resolves to a private address', async () => {
      prisma.webhookEvent.findUnique.mockResolvedValue(
        pending({ endpoint: { url: 'https://127.0.0.1/hook', secret: 's', isActive: true } }),
      );
      await service.send('ev1');
      expect(post).not.toHaveBeenCalled();
      expect(prisma.webhookEvent.update.mock.calls[0][0].data.lastError).toMatch(/non-public/);
    });
  });

  describe('redeliver', () => {
    it("refuses another merchant's endpoint", async () => {
      prisma.webhookEndpoint.findFirst.mockResolvedValue(null);
      await expect(service.redeliver('m2', 'ep1', 'ev1')).rejects.toThrow(NotFoundException);
      expect(prisma.webhookEvent.updateMany).not.toHaveBeenCalled();
    });

    it('resets the event scoped to the endpoint', async () => {
      prisma.webhookEndpoint.findFirst.mockResolvedValue({ id: 'ep1' });
      prisma.webhookEvent.updateMany.mockResolvedValue({ count: 1 });
      prisma.$executeRaw.mockResolvedValue(0);
      await expect(service.redeliver('m1', 'ep1', 'ev1')).resolves.toEqual({ id: 'ev1', requeued: true });
      expect(prisma.webhookEvent.updateMany.mock.calls[0][0].where).toEqual({ id: 'ev1', endpointId: 'ep1' });
    });
  });
});
