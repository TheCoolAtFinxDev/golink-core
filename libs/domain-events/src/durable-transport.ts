import { randomUUID } from 'node:crypto';
import type { GolinkDomainEvent } from './envelope.js';

export interface EventSql {
  $queryRawUnsafe<T = unknown>(query: string, ...values: unknown[]): Promise<T>;
  $executeRawUnsafe(query: string, ...values: unknown[]): Promise<number>;
}
export interface EventDatabase extends EventSql {
  $transaction<T>(work: (tx: EventSql) => Promise<T>): Promise<T>;
}
export interface EventRedis {
  xadd(...args: (string | number)[]): Promise<unknown>;
  xgroup(...args: (string | number)[]): Promise<unknown>;
  xautoclaim(...args: (string | number)[]): Promise<unknown>;
  xreadgroup(...args: (string | number)[]): Promise<unknown>;
  xack(...args: (string | number)[]): Promise<unknown>;
}
export class EventProcessingError extends Error {}

function errorLabel(error: unknown): string {
  // Prisma/HTTP errors can embed payloads or credentials. Persist a safe category.
  return error instanceof EventProcessingError ? error.message : error instanceof Error ? error.name : 'Unknown error';
}

export function parseDomainEvent(fields: string[], expectedSource: string): GolinkDomainEvent<Record<string, unknown>> {
  const position = fields.findIndex((value, index) => index % 2 === 0 && value === 'event');
  if (position < 0 || !fields[position + 1]) throw new EventProcessingError('Missing event field');
  let value: unknown;
  try { value = JSON.parse(fields[position + 1]); } catch { throw new EventProcessingError('Invalid event JSON'); }
  if (!value || typeof value !== 'object') throw new EventProcessingError('Invalid event envelope');
  const event = value as GolinkDomainEvent<Record<string, unknown>>;
  if (typeof event.id !== 'string' || !event.id || typeof event.type !== 'string' ||
      typeof event.subject !== 'string' || !event.subject || event.source !== expectedSource ||
      typeof event.occurredAt !== 'string' || !Number.isFinite(Date.parse(event.occurredAt)) ||
      !event.payload || typeof event.payload !== 'object' || Array.isArray(event.payload) ||
      (event.version !== undefined && (!Number.isSafeInteger(event.version) || event.version < 1))) {
    throw new EventProcessingError('Invalid event envelope');
  }
  return event;
}

export class OutboxRelay {
  constructor(private readonly db: EventDatabase, private readonly redis: EventRedis) {}

  async drain(limit = 25): Promise<number> {
    let published = 0;
    for (let i = 0; i < limit; i++) {
      const sent = await this.db.$transaction(async tx => {
        const rows = await tx.$queryRawUnsafe<Array<{ id: string; stream: string; envelope: unknown; attempts: number }>>(
          'SELECT id, stream, envelope, attempts FROM "DomainEventOutbox" WHERE "publishedAt" IS NULL AND "availableAt" <= CURRENT_TIMESTAMP ORDER BY "createdAt", id FOR UPDATE SKIP LOCKED LIMIT 1',
        );
        const row = rows[0];
        if (!row) return false;
        try {
          await this.redis.xadd(row.stream, '*', 'event', JSON.stringify(row.envelope));
        } catch (error) {
          const delay = Math.min(60_000, 1000 * 2 ** Math.min(row.attempts, 6));
          await tx.$executeRawUnsafe('UPDATE "DomainEventOutbox" SET attempts = attempts + 1, "lastError" = $2, "availableAt" = CURRENT_TIMESTAMP + ($3 * interval \'1 millisecond\') WHERE id = $1', row.id, errorLabel(error), delay);
          return false;
        }
        // If the process dies after XADD, this update rolls back. Re-delivery keeps
        // the same envelope ID and receivers deduplicate it in their transaction.
        await tx.$executeRawUnsafe('UPDATE "DomainEventOutbox" SET "publishedAt" = CURRENT_TIMESTAMP, attempts = attempts + 1, "lastError" = NULL WHERE id = $1', row.id);
        return true;
      });
      if (!sent) break;
      published++;
    }
    return published;
  }
}

type Event = GolinkDomainEvent<Record<string, unknown>>;
export interface ConsumerOptions {
  stream: string;
  group: string;
  source: string;
  subject: (event: Event) => string;
  apply: (tx: EventSql, event: Event) => Promise<void>;
  minIdleMs?: number;
  maxAttempts?: number;
}

export class DurableStreamConsumer {
  readonly consumerName = `worker-${randomUUID()}`;
  private claimCursor = '0-0';
  private groupReady = false;
  constructor(private readonly db: EventDatabase, private readonly redis: EventRedis, private readonly options: ConsumerOptions) {}

  async tick(blockMs = 0): Promise<void> {
    const o = this.options;
    if (!this.groupReady) {
      try { await this.redis.xgroup('CREATE', o.stream, o.group, '0', 'MKSTREAM'); }
      catch (error) { if (!(error instanceof Error) || !error.message.includes('BUSYGROUP')) throw error; }
      this.groupReady = true;
    }
    try {
      const claimed = await this.redis.xautoclaim(o.stream, o.group, this.consumerName, o.minIdleMs ?? 5000, this.claimCursor, 'COUNT', 25) as [string, Array<[string, string[]]>];
      this.claimCursor = claimed[0];
      for (const [id, fields] of claimed[1]) await this.handleMessage(id, fields);
      const args: (string | number)[] = ['GROUP', o.group, this.consumerName, 'COUNT', 25];
      if (blockMs > 0) args.push('BLOCK', blockMs);
      const results = await this.redis.xreadgroup(...args, 'STREAMS', o.stream, '>') as Array<[string, Array<[string, string[]]>]> | null;
      for (const [, messages] of results ?? []) for (const [id, fields] of messages) await this.handleMessage(id, fields);
    } catch (error) {
      if (error instanceof Error && error.message.includes('NOGROUP')) this.groupReady = false;
      throw error;
    }
  }

  async handleMessage(messageId: string, fields: string[]): Promise<void> {
    const o = this.options;
    try {
      const event = parseDomainEvent(fields, o.source);
      const subject = o.subject(event);
      await this.db.$transaction(async tx => {
        await tx.$executeRawUnsafe('SELECT pg_advisory_xact_lock(hashtextextended($1, 0))', subject);
        const seen = await tx.$queryRawUnsafe<Array<{ id: string }>>('SELECT id FROM "DomainEventReceipt" WHERE id = $1', event.id);
        if (seen.length) return;
        const cursors = await tx.$queryRawUnsafe<Array<{ version: number; occurredAt: Date }>>('SELECT version, "occurredAt" FROM "DomainEventCursor" WHERE subject = $1', subject);
        const cursor = cursors[0];
        const stale = cursor && (event.version !== undefined
          ? event.version <= cursor.version
          : cursor.version > 0 || Date.parse(event.occurredAt) <= cursor.occurredAt.getTime());
        if (!stale) {
          await o.apply(tx, event);
          await tx.$executeRawUnsafe('INSERT INTO "DomainEventCursor" (subject, version, "occurredAt") VALUES ($1, $2, $3) ON CONFLICT (subject) DO UPDATE SET version = EXCLUDED.version, "occurredAt" = EXCLUDED."occurredAt"', subject, event.version ?? 0, new Date(event.occurredAt));
        }
        await tx.$executeRawUnsafe('INSERT INTO "DomainEventReceipt" (id) VALUES ($1)', event.id);
      });
      await this.redis.xack(o.stream, o.group, messageId);
    } catch (error) {
      // Failed application transactions leave no receipt/cursor advancement. A
      // DB outage also leaves the Redis message pending, so it can be reclaimed.
      const failures = await this.db.$queryRawUnsafe<Array<{ deadAt: Date | null }>>(`
        INSERT INTO "DomainEventFailure" (stream, "messageId", fields, attempts, "lastError", "deadAt")
        VALUES ($1, $2, $3::jsonb, 1, $4, CASE WHEN $5 <= 1 THEN CURRENT_TIMESTAMP ELSE NULL END)
        ON CONFLICT (stream, "messageId") DO UPDATE SET attempts = "DomainEventFailure".attempts + 1,
          "lastError" = EXCLUDED."lastError", "failedAt" = CURRENT_TIMESTAMP,
          "deadAt" = CASE WHEN "DomainEventFailure".attempts + 1 >= $5 THEN CURRENT_TIMESTAMP ELSE NULL END
        RETURNING "deadAt"`, o.stream, messageId, JSON.stringify(fields), errorLabel(error), o.maxAttempts ?? 5);
      if (failures[0]?.deadAt) await this.redis.xack(o.stream, o.group, messageId);
    }
  }
}

// Operators replay a durable dead letter through the outbox after fixing its
// cause. Original event identity/version are retained; receipts make this safe.
export async function replayDeadLetter(db: EventDatabase, stream: string, messageId: string): Promise<void> {
  await db.$transaction(async tx => {
    const rows = await tx.$queryRawUnsafe<Array<{ fields: string[]; deadAt: Date | null }>>('SELECT fields, "deadAt" FROM "DomainEventFailure" WHERE stream = $1 AND "messageId" = $2 FOR UPDATE', stream, messageId);
    if (!rows[0]?.deadAt) throw new EventProcessingError('Dead letter not found');
    const expected = stream === 'golink.collect.events' ? 'collect-api' : stream === 'golink.transact.events' ? 'transact-api' : '';
    if (!expected) throw new EventProcessingError('Unknown stream');
    const event = parseDomainEvent(rows[0].fields, expected);
    await tx.$executeRawUnsafe('INSERT INTO "DomainEventOutbox" (id, stream, envelope) VALUES ($1, $2, $3::jsonb)', randomUUID(), stream, JSON.stringify(event));
    await tx.$executeRawUnsafe('UPDATE "DomainEventFailure" SET "replayedAt" = CURRENT_TIMESTAMP WHERE stream = $1 AND "messageId" = $2', stream, messageId);
  });
}
