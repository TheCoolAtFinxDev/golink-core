import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';
import { DurableStreamConsumer, EventProcessingError, GolinkEventType, GOLINK_STREAM_NAMES } from '@golink-suite/domain-events';
import type { EventDatabase, EventRedis, GolinkDomainEvent } from '@golink-suite/domain-events';
import { Prisma } from '../../generated/prisma';
import { PrismaService } from '../prisma/prisma.service';

type Event = GolinkDomainEvent<Record<string, unknown>>;
function text(payload: Record<string, unknown>, key: string): string {
  const value = payload[key];
  if (typeof value !== 'string' || !value.trim()) throw new EventProcessingError(`Invalid ${key}`);
  return value;
}

@Injectable()
export class RedisConsumerService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(RedisConsumerService.name);
  private redis!: Redis;
  private running = false;
  private work?: Promise<void>;
  constructor(private readonly config: ConfigService, private readonly prisma: PrismaService) {}

  async onModuleInit() {
    await this.prisma.$queryRawUnsafe('SELECT id FROM "DomainEventReceipt" LIMIT 0');
    this.redis = new Redis(this.config.get<string>('REDIS_URL', 'redis://localhost:6379'), {
      maxRetriesPerRequest: 1, enableOfflineQueue: false, commandTimeout: 3000,
    });
    this.redis.on('error', () => this.logger.warn('Redis unavailable; event processing will resume'));
    this.running = true;
    this.work = this.run(this.createConsumer(this.redis as unknown as EventRedis));
  }

  private async run(consumer: DurableStreamConsumer) {
    while (this.running) {
      try { await consumer.tick(1000); }
      catch { if (this.running) this.logger.error('Event processing interrupted; pending messages retained'); }
      if (this.running) await new Promise(resolve => setTimeout(resolve, 250));
    }
  }

  async onModuleDestroy() {
    this.running = false;
    this.redis?.disconnect();
    await this.work;
  }

  createConsumer(redis: EventRedis, minIdleMs = 5000, maxAttempts = 5): DurableStreamConsumer {
    return new DurableStreamConsumer(this.prisma as EventDatabase, redis, {
      stream: GOLINK_STREAM_NAMES.TRANSACT, group: 'collect-api', source: 'transact-api', minIdleMs, maxAttempts,
      subject: event => {
        if (![GolinkEventType.TransactPaymentCreated, GolinkEventType.TransactPaymentStatusChanged].includes(event.type)) {
          throw new EventProcessingError('Unsupported Transact event type');
        }
        return `payment:${text(event.payload, 'paymentId')}`;
      },
      apply: (tx, event) => this.applyPayment(tx as unknown as Prisma.TransactionClient, event),
    });
  }

  private async applyPayment(tx: Prisma.TransactionClient, event: Event) {
    const p = event.payload;
    const paymentId = text(p, 'paymentId');
    const merchantId = text(p, 'merchantId');
    const rail = text(p, 'rail');
    const status = text(p, event.type === GolinkEventType.TransactPaymentCreated ? 'status' : 'newStatus');
    if (!['PENDING', 'PROCESSING', 'SUCCEEDED', 'FAILED', 'CANCELLED'].includes(status)) throw new EventProcessingError('Invalid payment status');
    if (!['CARD', 'MPESA', 'ECOCASH', 'EFT', 'CPAY', 'PAYSLIP'].includes(rail)) throw new EventProcessingError('Invalid payment rail');
    if (p.billId !== null && (typeof p.billId !== 'string' || !p.billId.trim())) throw new EventProcessingError('Invalid billId');
    const billId = p.billId as string | null;
    const existing = await tx.paymentProjection.findUnique({ where: { transactPaymentId: paymentId } });
    const amount = p.amount ?? (event.version === undefined ? existing?.amount : undefined);
    const currency = p.currency ?? (event.version === undefined ? existing?.currency : undefined);
    if (typeof amount !== 'number' || !Number.isSafeInteger(amount) || amount < 0 || typeof currency !== 'string' || !currency.trim()) {
      throw new EventProcessingError('Payment snapshot incomplete; legacy status may need creation replay');
    }
    for (const key of ['pspReference', 'failureReason']) {
      if (p[key] !== undefined && p[key] !== null && typeof p[key] !== 'string') throw new EventProcessingError(`Invalid ${key}`);
    }
    const billIds = [...new Set([existing?.billId, billId].filter((id): id is string => Boolean(id)))].sort();
    for (const id of billIds) await tx.$executeRawUnsafe('SELECT pg_advisory_xact_lock(hashtextextended($1, 0))', `bill-total:${id}`);
    if (billId) {
      const bill = await tx.bill.findUnique({ where: { id: billId } });
      if (!bill) throw new EventProcessingError('Payment references a missing bill');
      if (bill.currency !== currency) throw new EventProcessingError('Payment currency does not match bill');
    }
    const data = {
      billId, merchantId, amount, currency, status, rail,
      pspReference: (p.pspReference as string | null | undefined) ?? null,
      failureReason: (p.failureReason as string | null | undefined) ?? null,
    };
    const createdAt = typeof p.createdAt === 'string' ? new Date(p.createdAt) : new Date(event.occurredAt);
    if (!Number.isFinite(createdAt.getTime())) throw new EventProcessingError('Invalid payment creation timestamp');
    await tx.paymentProjection.upsert({
      where: { transactPaymentId: paymentId },
      create: { transactPaymentId: paymentId, ...data, occurredAt: createdAt },
      update: { ...data, ...(typeof p.createdAt === 'string' ? { occurredAt: createdAt } : {}) },
    });
    for (const id of billIds) await this.syncBill(tx, id);
  }

  private async syncBill(tx: Prisma.TransactionClient, billId: string) {
    const bill = await tx.bill.findUnique({ where: { id: billId } });
    if (!bill || ['CANCELED', 'EXPIRED'].includes(bill.status)) return;
    const aggregate = await tx.paymentProjection.aggregate({
      where: { billId, status: 'SUCCEEDED', currency: bill.currency }, _sum: { amount: true },
    });
    const paid = aggregate._sum.amount ?? 0;
    const status = paid >= bill.amount ? 'PAID' : paid > 0 ? 'PARTIALLY_PAID' : 'PENDING';
    if (bill.status !== status) await tx.bill.update({ where: { id: billId }, data: { status } });
  }
}
