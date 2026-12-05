import { randomUUID } from 'node:crypto';
import Redis from 'ioredis';
import { PrismaClient } from '../../generated/prisma';
import { PrismaService } from '../prisma/prisma.service';
import { RedisConsumerService } from './redis-consumer.service';
import { DurableStreamConsumer, OutboxRelay, replayDeadLetter } from '@golink-suite/domain-events';
import type { EventDatabase, EventRedis } from '@golink-suite/domain-events';

const dbUrl = process.env['COLLECT_EVENT_TEST_DATABASE_URL'];
const redisUrl = process.env['EVENT_TEST_REDIS_URL'];
if (dbUrl || redisUrl) {
  if (!dbUrl || !redisUrl) throw new Error('Both isolated event test URLs are required');
  const db = new URL(dbUrl), redis = new URL(redisUrl);
  if (!['localhost', '127.0.0.1'].includes(db.hostname) || db.pathname !== '/golink_events_collect_test' ||
      !['localhost', '127.0.0.1'].includes(redis.hostname) || redis.port !== '56379' || redis.pathname !== '/13') {
    throw new Error('Event tests require golink_events_collect_test and disposable localhost Redis port 56379 database 13');
  }
}

(dbUrl && redisUrl ? describe : describe.skip)('Durable Collect events (PostgreSQL + Redis)', () => {
  let db: PrismaClient;
  let redis: Redis;
  let service: RedisConsumerService;
  const stream = 'golink.transact.events';
  const asRedis = (client = redis) => client as unknown as EventRedis;
  const consumer = () => service.createConsumer(asRedis(), 0, 3);
  const snapshot = (version: number, status = 'SUCCEEDED', paymentId = 'payment-1', amount = 1000, billId: string | null = 'bill-a') => ({
    id: randomUUID(), version, source: 'transact-api', type: version === 1 ? 'transact.payment.created' : 'transact.payment.status_changed',
    subject: `payment:${paymentId}`, occurredAt: new Date().toISOString(),
    payload: { paymentId, merchantId: 'merchant', billId, amount, currency: 'LSL', rail: 'MPESA', status, newStatus: status, pspReference: null, failureReason: null },
  });
  const enqueue = (event: unknown) => redis.xadd(stream, '*', 'event', JSON.stringify(event));
  const rows = <T = Record<string, unknown>>(sql: string, ...values: unknown[]) => db.$queryRawUnsafe<T[]>(sql, ...values);
  const projection = () => db.paymentProjection.findUniqueOrThrow({ where: { transactPaymentId: 'payment-1' } });
  const bill = () => db.bill.findUniqueOrThrow({ where: { id: 'bill-a' } });

  beforeAll(async () => {
    db = new PrismaClient({ datasources: { db: { url: dbUrl } } });
    await db.$connect();
    redis = new Redis(redisUrl!, { lazyConnect: true, maxRetriesPerRequest: 1, commandTimeout: 2000 });
    await redis.connect();
    service = new RedisConsumerService({} as never, db as PrismaService);
  });
  beforeEach(async () => {
    await redis.flushdb();
    await db.$executeRawUnsafe('TRUNCATE "DomainEventOutbox", "DomainEventReceipt", "DomainEventCursor", "DomainEventFailure", "PaymentProjection", "Bill", "BillerCollectionRailConfig", "Biller", "Organization" CASCADE');
    await db.organization.create({ data: { id: 'org', name: 'Test', code: 'TEST', type: 'BILLER' } });
    await db.biller.create({ data: { id: 'biller', organizationId: 'org', name: 'Test', code: 'TEST' } });
    await db.bill.create({ data: { id: 'bill-a', externalBillId: 'A', organizationId: 'org', billerId: 'biller', amount: 1000, currency: 'LSL' } });
  });
  afterAll(async () => { redis?.disconnect(); await db?.$disconnect(); });

  it('commits a rail change and versioned outbox entry together, and rolls both back on error', async () => {
    await expect(db.$transaction(async tx => {
      await tx.billerCollectionRailConfig.create({ data: { billerId: 'biller', rail: 'MPESA' } });
      throw new Error('rollback');
    })).rejects.toThrow('rollback');
    expect(await rows('SELECT id FROM "DomainEventOutbox"')).toHaveLength(0);
    expect(await db.billerCollectionRailConfig.count()).toBe(0);
    const rail = await db.billerCollectionRailConfig.create({ data: { billerId: 'biller', rail: 'MPESA' } });
    await db.billerCollectionRailConfig.update({ where: { id: rail.id }, data: { isActive: false } });
    const events = await rows<{ envelope: { version: number; payload: { isActive: boolean } } }>('SELECT envelope FROM "DomainEventOutbox" ORDER BY (envelope->>\'version\')::int');
    expect(events.map(e => e.envelope.version)).toEqual([1, 2]);
    expect(events[1].envelope.payload.isActive).toBe(false);
  });

  it('retains committed events while Redis is disconnected and drains them after recovery', async () => {
    await db.billerCollectionRailConfig.create({ data: { billerId: 'biller', rail: 'MPESA' } });
    const offline = new Redis(redisUrl!, { lazyConnect: true, enableOfflineQueue: false, maxRetriesPerRequest: 0 });
    offline.disconnect();
    expect(await new OutboxRelay(db as EventDatabase, asRedis(offline)).drain()).toBe(0);
    const [pending] = await rows<{ publishedAt: Date | null; attempts: number }>('SELECT "publishedAt", attempts FROM "DomainEventOutbox"');
    expect(pending).toMatchObject({ publishedAt: null, attempts: 1 });
    await db.$executeRawUnsafe('UPDATE "DomainEventOutbox" SET "availableAt" = CURRENT_TIMESTAMP');
    expect(await new OutboxRelay(db as EventDatabase, asRedis()).drain()).toBe(1);
    expect(await redis.xlen('golink.collect.events')).toBe(1);
  });

  it('deduplicates delivery after Redis accepted an event but the publishing transaction rolled back', async () => {
    const event = snapshot(1);
    await db.$executeRawUnsafe('INSERT INTO "DomainEventOutbox" (id, stream, envelope) VALUES ($1, $2, $3::jsonb)', event.id, stream, JSON.stringify(event));
    const broken = { $transaction: (work: (tx: unknown) => Promise<unknown>) => db.$transaction(async tx => { await work(tx); throw new Error('crash after XADD'); }) } as unknown as EventDatabase;
    await expect(new OutboxRelay(broken, asRedis()).drain()).rejects.toThrow();
    expect(await redis.xlen(stream)).toBe(1);
    await new OutboxRelay(db as EventDatabase, asRedis()).drain();
    expect(await redis.xlen(stream)).toBe(2);
    await consumer().tick();
    expect(await db.paymentProjection.count()).toBe(1);
    expect(await rows('SELECT id FROM "DomainEventReceipt"')).toHaveLength(1);
    expect((await bill()).status).toBe('PAID');
  });

  it('bootstraps history written before the consumer group existed', async () => {
    await enqueue(snapshot(1));
    await consumer().tick();
    expect((await projection()).status).toBe('SUCCEEDED');
    expect((await bill()).status).toBe('PAID');
  });

  it('creates a projection from a newer full status snapshot and ignores older/reordered events', async () => {
    await enqueue(snapshot(3, 'FAILED'));
    await enqueue(snapshot(2, 'SUCCEEDED'));
    await enqueue(snapshot(1, 'PENDING'));
    await consumer().tick();
    expect((await projection()).status).toBe('FAILED');
    expect((await bill()).status).toBe('PENDING');
    expect((await rows<{ version: number }>('SELECT version FROM "DomainEventCursor"'))[0].version).toBe(3);
  });

  it('reclaims a message abandoned by a crashed worker', async () => {
    await redis.xgroup('CREATE', stream, 'collect-api', '0', 'MKSTREAM');
    await enqueue(snapshot(1));
    await redis.xreadgroup('GROUP', 'collect-api', 'crashed-worker', 'STREAMS', stream, '>');
    await consumer().tick();
    expect((await projection()).status).toBe('SUCCEEDED');
    expect((await redis.xpending(stream, 'collect-api'))[0]).toBe(0);
  });

  it('retries ACK after a committed transaction without applying the event twice', async () => {
    const event = snapshot(1);
    const c = consumer();
    await enqueue(event);
    const ack = jest.spyOn(redis, 'xack').mockRejectedValueOnce(new Error('ACK lost'));
    await c.tick();
    expect((await redis.xpending(stream, 'collect-api'))[0]).toBe(1);
    ack.mockRestore();
    await consumer().tick();
    expect(await rows('SELECT id FROM "DomainEventReceipt"')).toHaveLength(1);
    expect((await redis.xpending(stream, 'collect-api'))[0]).toBe(0);
  });

  it('serializes concurrent payments for one bill and recomputes partial totals on returns', async () => {
    const c = consumer();
    const first = snapshot(1, 'SUCCEEDED', 'payment-1', 600), second = snapshot(1, 'SUCCEEDED', 'payment-2', 400);
    await Promise.all([c.handleMessage('10-0', ['event', JSON.stringify(first)]), c.handleMessage('11-0', ['event', JSON.stringify(second)])]);
    expect((await bill()).status).toBe('PAID');
    await c.handleMessage('12-0', ['event', JSON.stringify(snapshot(2, 'FAILED', 'payment-1', 600))]);
    expect((await bill()).status).toBe('PARTIALLY_PAID');
    await c.handleMessage('13-0', ['event', JSON.stringify(snapshot(2, 'FAILED', 'payment-2', 400))]);
    expect((await bill()).status).toBe('PENDING');
  });

  it.each(['CANCELED', 'EXPIRED'] as const)('preserves the explicit bill lifecycle state %s', async status => {
    await db.bill.update({ where: { id: 'bill-a' }, data: { status } });
    await enqueue(snapshot(1)); await consumer().tick();
    expect((await bill()).status).toBe(status);
  });

  it('retains invalid currency events as dead letters and replays after the cause is fixed', async () => {
    const event = snapshot(2); event.payload.currency = 'USD';
    const messageId = (await enqueue(event))!;
    const c = consumer();
    await c.tick(); await c.tick(); await c.tick();
    expect(await db.paymentProjection.count()).toBe(0);
    expect(await rows('SELECT id FROM "DomainEventReceipt"')).toHaveLength(0);
    const [failure] = await rows<{ attempts: number; deadAt: Date }>('SELECT attempts, "deadAt" FROM "DomainEventFailure"');
    expect(failure.attempts).toBe(3); expect(failure.deadAt).not.toBeNull();
    expect((await redis.xpending(stream, 'collect-api'))[0]).toBe(0);
    await db.bill.update({ where: { id: 'bill-a' }, data: { currency: 'USD' } });
    await replayDeadLetter(db as EventDatabase, stream, messageId);
    await new OutboxRelay(db as EventDatabase, asRedis()).drain();
    await c.tick();
    expect((await projection()).currency).toBe('USD');
    expect((await bill()).status).toBe('PAID');
  });

  it('does not silently acknowledge a missing bill; receipt and projection roll back', async () => {
    await enqueue(snapshot(2, 'SUCCEEDED', 'payment-1', 1000, 'missing'));
    await consumer().tick();
    expect(await db.paymentProjection.count()).toBe(0);
    expect(await rows('SELECT id FROM "DomainEventReceipt"')).toHaveLength(0);
    expect((await redis.xpending(stream, 'collect-api'))[0]).toBe(1);
  });

  it('preserves malformed records in the dead-letter table and refuses blind replay', async () => {
    const messageId = (await redis.xadd(stream, '*', 'event', '{bad'))!;
    const c = consumer(); await c.tick(); await c.tick(); await c.tick();
    expect(await rows('SELECT "deadAt" FROM "DomainEventFailure" WHERE "deadAt" IS NOT NULL')).toHaveLength(1);
    await expect(replayDeadLetter(db as EventDatabase, stream, messageId)).rejects.toThrow();
    expect(await rows('SELECT id FROM "DomainEventOutbox"')).toHaveLength(0);
  });

  it('does not let unversioned legacy events overwrite a versioned snapshot', async () => {
    await enqueue(snapshot(2, 'FAILED'));
    const { version: _version, ...legacy } = snapshot(1, 'SUCCEEDED');
    await enqueue(legacy); await consumer().tick();
    expect((await projection()).status).toBe('FAILED');
  });

  it('retries a legacy status that arrived before creation instead of losing it', async () => {
    const { version: _statusVersion, ...status } = snapshot(2);
    const payload = status.payload as Partial<typeof status.payload>;
    delete payload.amount; delete payload.currency;
    await enqueue(status);
    const c = consumer(); await c.tick();
    expect(await db.paymentProjection.count()).toBe(0);
    const { version: _createVersion, ...created } = snapshot(1, 'PENDING');
    created.occurredAt = new Date(Date.now() - 10000).toISOString();
    await enqueue(created); await c.tick(); await c.tick();
    // A failed legacy status can hit its retry limit before the creation is
    // consumed; if so, replay it explicitly rather than dropping it.
    const failures = await rows<{ messageId: string }>('SELECT "messageId" FROM "DomainEventFailure" WHERE "deadAt" IS NOT NULL');
    for (const failure of failures) await replayDeadLetter(db as EventDatabase, stream, failure.messageId);
    if (failures.length) { await new OutboxRelay(db as EventDatabase, asRedis()).drain(); await c.tick(); }
    expect((await projection()).status).toBe('SUCCEEDED');
  });

  it('rolls back business effects and receipt if processing crashes before commit', async () => {
    const event = snapshot(1);
    const c = new DurableStreamConsumer(db as EventDatabase, asRedis(), {
      stream, group: 'collect-api', source: 'transact-api', subject: () => 'test-subject',
      apply: async tx => { await tx.$executeRawUnsafe('UPDATE "Bill" SET status = \'PAID\' WHERE id = $1', 'bill-a'); throw new Error('crash'); },
    });
    await enqueue(event); await c.tick();
    expect((await bill()).status).toBe('PENDING');
    expect(await rows('SELECT id FROM "DomainEventReceipt"')).toHaveLength(0);
    expect(await rows('SELECT subject FROM "DomainEventCursor"')).toHaveLength(0);
  });
});
