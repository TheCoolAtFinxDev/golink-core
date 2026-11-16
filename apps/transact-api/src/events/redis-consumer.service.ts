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
      stream: GOLINK_STREAM_NAMES.COLLECT, group: 'transact-api', source: 'collect-api', minIdleMs, maxAttempts,
      subject: event => {
        if (event.type !== GolinkEventType.CollectBillerRailConfigured) throw new EventProcessingError('Unsupported Collect event type');
        return `biller:${text(event.payload, 'billerId')}:rail:${text(event.payload, 'rail')}`;
      },
      apply: (tx, event) => this.applyRail(tx as unknown as Prisma.TransactionClient, event),
    });
  }

  private async applyRail(tx: Prisma.TransactionClient, event: Event) {
    const p = event.payload;
    const billerId = text(p, 'billerId');
    const organizationId = text(p, 'organizationId');
    const name = text(p, 'billerName');
    const code = text(p, 'billerCode');
    const rail = text(p, 'rail');
    if (!['CARD', 'BANK', 'MPESA', 'ECOCASH', 'PAYSLIP', 'EMPLOYER'].includes(rail) || typeof p.isActive !== 'boolean') {
      throw new EventProcessingError('Invalid biller rail');
    }
    const config = p.config;
    if (rail === 'BANK' && p.isActive) {
      if (!config || typeof config !== 'object' || Array.isArray(config)) throw new EventProcessingError('Missing active CPS config');
      for (const key of ['clientProfileNumber', 'nominatedAccountNumber', 'fileNamePrefix', 'clientIndicator']) text(config as Record<string, unknown>, key);
    }
    // Different rails for the same biller must not race to create its merchant.
    await tx.$executeRawUnsafe('SELECT pg_advisory_xact_lock(hashtextextended($1, 0))', `biller-profile:${billerId}`);
    const existing = await tx.merchant.findUnique({ where: { collectBillerId: billerId } });
    let merchantId: string;
    if (existing) {
      await tx.merchant.update({ where: { id: existing.id }, data: { name, collectOrganizationId: organizationId } });
      merchantId = existing.id;
    } else {
      const base = `biller-${code.toLowerCase()}`;
      let slug = base;
      let suffix = 1;
      while (await tx.merchant.findUnique({ where: { slug } })) slug = `${base}-${suffix++}`;
      const merchant = await tx.merchant.create({ data: { name, slug, type: 'BILLER', collectBillerId: billerId, collectOrganizationId: organizationId } });
      merchantId = merchant.id;
    }
    if (rail === 'BANK') {
      if (!p.isActive) {
        await tx.merchantPspConfig.updateMany({ where: { merchantId, rail: 'EFT' }, data: { isActive: false } });
      } else {
        await tx.merchantPspConfig.upsert({
          where: { merchantId_rail: { merchantId, rail: 'EFT' } },
          create: { merchantId, rail: 'EFT', isActive: true, config: config as Prisma.InputJsonValue },
          update: { isActive: true, config: config as Prisma.InputJsonValue },
        });
      }
    }
  }
}
