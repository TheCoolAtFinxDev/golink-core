import { createGolinkDomainEvent, GolinkEventType } from '@golink-suite/domain-events';
import type { CollectBillerRailConfiguredPayload } from '@golink-suite/domain-events';
import { RedisConsumerService } from './redis-consumer.service';

jest.mock('ioredis', () => jest.fn().mockImplementation(() => ({})));

function makePrismaMock() {
  return {
    merchant: { findUnique: jest.fn(), update: jest.fn(), create: jest.fn() },
  };
}

function makeRedisMock() {
  return { xack: jest.fn() };
}

const railConfiguredPayload: CollectBillerRailConfiguredPayload = {
  billerId: 'biller-1',
  organizationId: 'org-1',
  billerName: 'Test Biller',
  billerCode: 'TEST-BILLER-1',
  rail: 'MPESA',
  isActive: true,
};

describe('RedisConsumerService', () => {
  let prisma: ReturnType<typeof makePrismaMock>;
  let service: RedisConsumerService;

  beforeEach(() => {
    prisma = makePrismaMock();
    service = new RedisConsumerService({ get: jest.fn() } as never, prisma as never);
    // Bypass onModuleInit's real Redis connection — these tests exercise the message
    // handling logic directly, not the poll loop or connection lifecycle.
    (service as unknown as { redis: unknown }).redis = makeRedisMock();
  });

  describe('handleBillerRailConfigured (private, via handleMessage dispatch)', () => {
    async function dispatch(payload: CollectBillerRailConfiguredPayload) {
      const event = createGolinkDomainEvent(GolinkEventType.CollectBillerRailConfigured, 'collect-api', `biller:${payload.billerId}`, payload);
      await (service as unknown as { handleMessage(id: string, fields: string[]): Promise<void> }).handleMessage(
        '1-0',
        ['event', JSON.stringify(event)],
      );
    }

    it('creates a Merchant(type: BILLER) profile linked by collectBillerId on first sight', async () => {
      prisma.merchant.findUnique.mockResolvedValueOnce(null); // no existing link
      prisma.merchant.findUnique.mockResolvedValueOnce(null); // uniqueSlug: slug free on first try

      await dispatch(railConfiguredPayload);

      expect(prisma.merchant.create).toHaveBeenCalledWith({
        data: {
          name: 'Test Biller',
          slug: 'biller-test-biller-1',
          type: 'BILLER',
          collectBillerId: 'biller-1',
          collectOrganizationId: 'org-1',
        },
      });
      expect(prisma.merchant.update).not.toHaveBeenCalled();
    });

    it('is idempotent: a second event for the same Biller updates the existing Merchant instead of creating a duplicate', async () => {
      prisma.merchant.findUnique.mockResolvedValueOnce({ id: 'merchant-1', collectBillerId: 'biller-1' });

      await dispatch({ ...railConfiguredPayload, billerName: 'Renamed Biller' });

      expect(prisma.merchant.create).not.toHaveBeenCalled();
      expect(prisma.merchant.update).toHaveBeenCalledWith({
        where: { id: 'merchant-1' },
        data: { name: 'Renamed Biller', collectOrganizationId: 'org-1' },
      });
    });

    it('appends a numeric suffix when the derived slug is already taken by an unrelated Merchant', async () => {
      prisma.merchant.findUnique.mockResolvedValueOnce(null); // no existing link for this billerId
      prisma.merchant.findUnique.mockResolvedValueOnce({ id: 'other-merchant', slug: 'biller-test-biller-1' }); // slug taken
      prisma.merchant.findUnique.mockResolvedValueOnce(null); // suffixed slug is free

      await dispatch(railConfiguredPayload);

      expect(prisma.merchant.create).toHaveBeenCalledWith(
        expect.objectContaining({ data: expect.objectContaining({ slug: 'biller-test-biller-1-1' }) }),
      );
    });

    it('acks the message after successfully processing it', async () => {
      prisma.merchant.findUnique.mockResolvedValue(null);

      await dispatch(railConfiguredPayload);

      const redis = (service as unknown as { redis: { xack: jest.Mock } }).redis;
      expect(redis.xack).toHaveBeenCalledWith(expect.any(String), 'transact-api', '1-0');
    });
  });

  describe('handleMessage', () => {
    it('acks and does nothing for an unrecognized event type, without touching Prisma', async () => {
      const event = createGolinkDomainEvent(GolinkEventType.CollectBillCreated, 'collect-api', 'bill:1', {
        billId: 'bill-1',
        organizationId: 'org-1',
        customerId: 'cust-1',
        amount: 100,
        currency: 'LSL',
      });

      await (service as unknown as { handleMessage(id: string, fields: string[]): Promise<void> }).handleMessage(
        '2-0',
        ['event', JSON.stringify(event)],
      );

      expect(prisma.merchant.findUnique).not.toHaveBeenCalled();
      const redis = (service as unknown as { redis: { xack: jest.Mock } }).redis;
      expect(redis.xack).toHaveBeenCalledWith(expect.any(String), 'transact-api', '2-0');
    });

    it('acks without throwing when the message has no event field at all', async () => {
      const redis = (service as unknown as { redis: { xack: jest.Mock } }).redis;

      await (service as unknown as { handleMessage(id: string, fields: string[]): Promise<void> }).handleMessage(
        '3-0',
        ['someOtherField', 'x'],
      );

      expect(redis.xack).toHaveBeenCalledWith(expect.any(String), 'transact-api', '3-0');
    });

    it('acks without throwing when the event field is present but its value is empty', async () => {
      const redis = (service as unknown as { redis: { xack: jest.Mock } }).redis;

      await (service as unknown as { handleMessage(id: string, fields: string[]): Promise<void> }).handleMessage(
        '4-0',
        ['event', ''],
      );

      expect(redis.xack).toHaveBeenCalledWith(expect.any(String), 'transact-api', '4-0');
    });
  });
});
