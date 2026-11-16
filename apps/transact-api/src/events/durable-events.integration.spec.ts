import { randomUUID } from 'node:crypto';
import Redis from 'ioredis';
import { PrismaClient } from '../../generated/prisma';
import { PrismaService } from '../prisma/prisma.service';
import { RedisConsumerService } from './redis-consumer.service';
import { RedisPublisherService } from './redis-publisher.service';
import { OutboxRelay } from '@golink-suite/domain-events';
import type { EventDatabase, EventRedis } from '@golink-suite/domain-events';

const dbUrl = process.env['TRANSACT_EVENT_TEST_DATABASE_URL'];
const redisUrl = process.env['TRANSACT_EVENT_TEST_REDIS_URL'];
if (dbUrl || redisUrl) {
  if (!dbUrl || !redisUrl) throw new Error('Both Transact event test URLs are required');
  const db = new URL(dbUrl), redis = new URL(redisUrl);
  if (!['localhost', '127.0.0.1'].includes(db.hostname) || db.pathname !== '/golink_events_transact_test' ||
      !['localhost', '127.0.0.1'].includes(redis.hostname) || redis.port !== '56379' || redis.pathname !== '/14') {
    throw new Error('Event tests require golink_events_transact_test and disposable localhost Redis port 56379 database 14');
  }
}

(dbUrl && redisUrl ? describe : describe.skip)('Durable Transact events (PostgreSQL + Redis)', () => {
  let db: PrismaClient;
  let redis: Redis;
  let service: RedisConsumerService;
  const stream = 'golink.collect.events';
  const consumer = () => service.createConsumer(redis as unknown as EventRedis, 0, 2);
  const config = { clientProfileNumber: 'TEST', nominatedAccountNumber: '123', fileNamePrefix: 'TEST', clientIndicator: 'IC' };
  const event = (version: number, isActive = true) => ({
    id: randomUUID(), version, type: 'collect.biller.rail_configured', source: 'collect-api', subject: 'biller:test', occurredAt: new Date().toISOString(),
    payload: { billerId: 'test', organizationId: 'org', billerName: 'Test', billerCode: 'TEST', rail: 'BANK', isActive, config: isActive ? config : null },
  });
  const enqueue = (value: unknown) => redis.xadd(stream, '*', 'event', JSON.stringify(value));
  const paymentData = () => ({ id: 'payment', merchantId: 'source-merchant', apiClientId: 'client', direction: 'DEBIT' as const, rail: 'MPESA' as const, sourceSystem: 'GOLINK_COLLECT' as const, idempotencyKey: 'payment', payer: {}, payee: {}, amount: 12.34, currency: 'LSL', metadata: { billId: 'bill-a' } });

  beforeAll(async () => {
    db = new PrismaClient({ datasources: { db: { url: dbUrl } } }); await db.$connect();
    redis = new Redis(redisUrl!, { lazyConnect: true, maxRetriesPerRequest: 1, commandTimeout: 2000 }); await redis.connect();
    service = new RedisConsumerService({} as never, db as PrismaService);
  });
  beforeEach(async () => {
    await redis.flushdb();
    await db.$executeRawUnsafe('TRUNCATE "DomainEventOutbox", "DomainEventReceipt", "DomainEventCursor", "DomainEventFailure", "Merchant" CASCADE');
    await db.merchant.create({ data: { id: 'source-merchant', name: 'Source', slug: 'source' } });
    await db.apiClient.create({ data: { id: 'client', merchantId: 'source-merchant', name: 'Test', keyHash: 'test', keyPrefix: 'test', sourceSystem: 'GOLINK_COLLECT' } });
  });
  afterAll(async () => { redis?.disconnect(); await db?.$disconnect(); });

  it('captures payment creation/status/amount snapshots atomically, without calling a publisher', async () => {
    await db.paymentInstruction.create({ data: paymentData() });
    await db.paymentInstruction.update({ where: { id: 'payment' }, data: { status: 'SUCCEEDED' } });
    const outbox = await db.domainEventOutbox.findMany({ orderBy: { createdAt: 'asc' } });
    expect(outbox).toHaveLength(2);
    expect(outbox[0].envelope).toMatchObject({ version: 1, type: 'transact.payment.created', payload: { amount: 1234, billId: 'bill-a', status: 'PENDING' } });
    expect(outbox[1].envelope).toMatchObject({ version: 2, payload: { amount: 1234, currency: 'LSL', newStatus: 'SUCCEEDED' } });
    await new OutboxRelay(db as EventDatabase, redis as unknown as EventRedis).drain();
    expect(await redis.xlen('golink.transact.events')).toBe(2);
  });

  it('rolls payment and snapshot back together', async () => {
    await expect(db.$transaction(async tx => { await tx.paymentInstruction.create({ data: paymentData() }); throw new Error('rollback'); })).rejects.toThrow();
    expect(await db.paymentInstruction.count()).toBe(0);
    expect(await db.domainEventOutbox.count()).toBe(0);
  });

  it('adds outcome details as a newer snapshot without allowing stale outcomes to change status', async () => {
    await db.paymentInstruction.create({ data: paymentData() });
    await db.paymentInstruction.update({ where: { id: 'payment' }, data: { status: 'FAILED' } });
    const publisher = new RedisPublisherService({} as never, db as PrismaService);
    await publisher.recordPaymentOutcome({ paymentId: 'payment', merchantId: 'source-merchant', billId: 'bill-a', rail: 'MPESA', previousStatus: 'PROCESSING', newStatus: 'FAILED', pspReference: 'ref', failureReason: 'declined' });
    const current = await db.paymentInstruction.findUniqueOrThrow({ where: { id: 'payment' } });
    expect(current.eventVersion).toBe(3);
    expect(current.eventFailureReason).toBe('declined');
    await publisher.recordPaymentOutcome({ paymentId: 'payment', merchantId: 'source-merchant', billId: 'bill-a', rail: 'MPESA', previousStatus: 'PROCESSING', newStatus: 'SUCCEEDED', pspReference: 'stale', failureReason: null });
    expect((await db.paymentInstruction.findUniqueOrThrow({ where: { id: 'payment' } })).status).toBe('FAILED');
    expect(await db.domainEventOutbox.count()).toBe(3);
  });

  it('queues authoritative reconciliation snapshots without executing payments', async () => {
    await db.paymentInstruction.create({ data: paymentData() });
    await db.$executeRawUnsafe('UPDATE "PaymentInstruction" SET "eventVersion" = "eventVersion" WHERE id = $1', 'payment');
    expect((await db.paymentInstruction.findUniqueOrThrow({ where: { id: 'payment' } })).status).toBe('PENDING');
    expect(await db.domainEventOutbox.count()).toBe(2);
    expect(await db.paymentExecution.count()).toBe(0);
  });

  it('applies BANK/EFT once and ignores an old enable after a newer disable', async () => {
    const first = event(1); await enqueue(first); await enqueue(first);
    const c = consumer(); await c.tick();
    const merchant = await db.merchant.findUniqueOrThrow({ where: { collectBillerId: 'test' } });
    expect(await db.merchantPspConfig.findUnique({ where: { merchantId_rail: { merchantId: merchant.id, rail: 'EFT' } } })).toMatchObject({ isActive: true });
    await enqueue(event(3, false)); await enqueue(event(2, true)); await c.tick();
    expect(await db.merchantPspConfig.findUnique({ where: { merchantId_rail: { merchantId: merchant.id, rail: 'EFT' } } })).toMatchObject({ isActive: false });
    expect(await db.merchant.count({ where: { collectBillerId: 'test' } })).toBe(1);
    expect(await db.domainEventReceipt.count()).toBe(3);
  });

  it('does not partially create a merchant for invalid active CPS configuration', async () => {
    const invalid = event(1); invalid.payload.config = null;
    await enqueue(invalid); const c = consumer(); await c.tick(); await c.tick();
    expect(await db.merchant.count({ where: { collectBillerId: 'test' } })).toBe(0);
    expect(await db.domainEventReceipt.count()).toBe(0);
    expect(await db.domainEventCursor.count()).toBe(0);
    expect(await db.domainEventFailure.count({ where: { deadAt: { not: null } } })).toBe(1);
  });

  it('recovers an abandoned biller configuration message with a different worker identity', async () => {
    await redis.xgroup('CREATE', stream, 'transact-api', '0', 'MKSTREAM'); await enqueue(event(1));
    await redis.xreadgroup('GROUP', 'transact-api', 'crashed', 'STREAMS', stream, '>');
    await consumer().tick();
    expect(await db.merchant.count({ where: { collectBillerId: 'test' } })).toBe(1);
    expect((await redis.xpending(stream, 'transact-api'))[0]).toBe(0);
  });
});
