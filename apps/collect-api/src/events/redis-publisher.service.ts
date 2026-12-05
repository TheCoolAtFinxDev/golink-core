import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';
import { OutboxRelay } from '@golink-suite/domain-events';
import type { EventDatabase, EventRedis } from '@golink-suite/domain-events';
import { PrismaService } from '../prisma/prisma.service';

// Outbox insertion is performed by database triggers in the source transaction.
@Injectable()
export class RedisPublisherService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(RedisPublisherService.name);
  private redis!: Redis;
  private running = false;
  private work?: Promise<void>;

  constructor(private readonly config: ConfigService, private readonly prisma: PrismaService) {}

  async onModuleInit() {
    await this.prisma.$queryRawUnsafe('SELECT id FROM "DomainEventOutbox" LIMIT 0');
    this.redis = new Redis(this.config.get<string>('REDIS_URL', 'redis://localhost:6379'), {
      maxRetriesPerRequest: 1, enableOfflineQueue: false, commandTimeout: 2000,
    });
    this.redis.on('error', () => this.logger.warn('Redis unavailable; committed events remain in the outbox'));
    const relay = new OutboxRelay(this.prisma as EventDatabase, this.redis as unknown as EventRedis);
    this.running = true;
    this.work = this.run(relay);
  }

  private async run(relay: OutboxRelay) {
    while (this.running) {
      try { await relay.drain(); }
      catch { if (this.running) this.logger.error('Outbox relay failed; events retained for retry'); }
      if (this.running) await new Promise(resolve => setTimeout(resolve, 500));
    }
  }

  async onModuleDestroy() {
    this.running = false;
    this.redis?.disconnect();
    await this.work;
  }

}
