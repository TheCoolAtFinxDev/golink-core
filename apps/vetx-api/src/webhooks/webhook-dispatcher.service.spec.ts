import { createHmac } from 'node:crypto';
import { WebhookDeliveryStatus } from '../../generated/prisma';
import {
  MAX_ATTEMPTS,
  RETRY_DELAYS_MS,
  WebhookDispatcherService,
} from './webhook-dispatcher.service';
import { signWebhookPayload } from './webhook-signature';
import { assertDeliverableUrl } from './webhook-url';

describe('signWebhookPayload', () => {
  it('signs "<t>.<body>" with HMAC-SHA256', () => {
    const body = '{"id":"evt_1"}';
    const expected = createHmac('sha256', 'whsec_x')
      .update(`1700000000.${body}`)
      .digest('hex');
    expect(signWebhookPayload('whsec_x', body, 1700000000)).toBe(
      `t=1700000000,v1=${expected}`,
    );
  });
});

describe('assertDeliverableUrl', () => {
  it.each([
    'https://127.0.0.1/hook',
    'https://10.1.2.3/hook',
    'https://169.254.169.254/latest',
    'https://[::1]/hook',
  ])('rejects private address %s for external clients', async (url) => {
    await expect(assertDeliverableUrl(url, false)).rejects.toThrow(
      /non-public/,
    );
  });

  it('requires https for external clients', async () => {
    await expect(
      assertDeliverableUrl('http://8.8.8.8/hook', false),
    ).rejects.toThrow(/https/);
  });

  it('allows public https addresses', async () => {
    await expect(
      assertDeliverableUrl('https://8.8.8.8/hook', false),
    ).resolves.toBeUndefined();
  });

  it('allows private http targets for internal clients', async () => {
    await expect(
      assertDeliverableUrl('http://localhost:4001/hook', true),
    ).resolves.toBeUndefined();
  });
});

describe('WebhookDispatcherService.deliver', () => {
  const baseDelivery = {
    id: 'del_1',
    status: WebhookDeliveryStatus.PENDING,
    attempts: 0,
    eventType: 'kyc_case.created',
    payload: { id: 'evt_1', type: 'kyc_case.created' },
    endpoint: {
      url: 'http://localhost:9999/hook',
      secret: 'whsec_x',
      isActive: true,
      client: { type: 'INTERNAL', isActive: true },
    },
  };

  let prisma: { webhookDelivery: { findUnique: jest.Mock; update: jest.Mock } };
  let service: WebhookDispatcherService;
  const fetchMock = jest.fn();

  beforeEach(() => {
    prisma = { webhookDelivery: { findUnique: jest.fn(), update: jest.fn() } };
    service = new WebhookDispatcherService(prisma as never);
    fetchMock.mockReset();
    global.fetch = fetchMock as never;
  });

  it('marks a 2xx response SUCCEEDED and sends the signature headers', async () => {
    prisma.webhookDelivery.findUnique.mockResolvedValue(baseDelivery);
    fetchMock.mockResolvedValue({ ok: true, status: 200, body: null });

    await service.deliver('del_1');

    const [, init] = fetchMock.mock.calls[0];
    expect(init.headers['X-Vetx-Signature']).toMatch(/^t=\d+,v1=[0-9a-f]{64}$/);
    expect(init.headers['X-Vetx-Event']).toBe('kyc_case.created');
    expect(init.redirect).toBe('manual');
    expect(prisma.webhookDelivery.update.mock.calls[0][0].data).toMatchObject({
      status: WebhookDeliveryStatus.SUCCEEDED,
      attempts: 1,
      lastStatusCode: 200,
    });
  });

  it('schedules a retry with backoff on a non-2xx response', async () => {
    prisma.webhookDelivery.findUnique.mockResolvedValue(baseDelivery);
    fetchMock.mockResolvedValue({ ok: false, status: 503, body: null });
    const before = Date.now();

    await service.deliver('del_1');

    const { data } = prisma.webhookDelivery.update.mock.calls[0][0];
    expect(data).toMatchObject({
      status: WebhookDeliveryStatus.PENDING,
      attempts: 1,
      lastError: 'HTTP 503',
    });
    expect(data.nextAttemptAt.getTime()).toBeGreaterThanOrEqual(
      before + RETRY_DELAYS_MS[0],
    );
  });

  it('marks FAILED once retries are exhausted', async () => {
    prisma.webhookDelivery.findUnique.mockResolvedValue({
      ...baseDelivery,
      attempts: MAX_ATTEMPTS - 1,
    });
    fetchMock.mockRejectedValue(new Error('ECONNREFUSED'));

    await service.deliver('del_1');

    expect(prisma.webhookDelivery.update.mock.calls[0][0].data).toMatchObject({
      status: WebhookDeliveryStatus.FAILED,
      attempts: MAX_ATTEMPTS,
      lastError: 'ECONNREFUSED',
    });
  });

  it('fails without sending when the endpoint is disabled', async () => {
    prisma.webhookDelivery.findUnique.mockResolvedValue({
      ...baseDelivery,
      endpoint: { ...baseDelivery.endpoint, isActive: false },
    });

    await service.deliver('del_1');

    expect(fetchMock).not.toHaveBeenCalled();
    expect(prisma.webhookDelivery.update.mock.calls[0][0].data.status).toBe(
      WebhookDeliveryStatus.FAILED,
    );
  });
});
