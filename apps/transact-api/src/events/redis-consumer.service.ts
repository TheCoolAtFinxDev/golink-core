import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';
import {
  GolinkDomainEvent,
  GolinkEventType,
  GOLINK_STREAM_NAMES,
  CollectBillerRailConfiguredPayload,
} from '@golink-suite/domain-events';
import { PrismaService } from '../prisma/prisma.service';

const CONSUMER_GROUP = 'transact-api';
const CONSUMER_NAME = 'transact-api-1';
const BLOCK_MS = 5000;

// Mirrors collect-api's RedisConsumerService (apps/collect-api/src/events/redis-consumer.service.ts),
// reading the Collect stream instead of the Transact one. Keeps Merchant(type: BILLER) profiles
// in sync with Billers onboarded in Collect — see documentation on Merchant.collectBillerId.
@Injectable()
export class RedisConsumerService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(RedisConsumerService.name);
  private redis!: Redis;
  private running = false;

  constructor(
    private readonly config: ConfigService,
    private readonly prisma: PrismaService,
  ) {}

  async onModuleInit() {
    const url = this.config.get<string>('REDIS_URL', 'redis://localhost:6379');
    this.redis = new Redis(url);
    await this.ensureConsumerGroup();
    this.running = true;
    this.poll();
  }

  async onModuleDestroy() {
    this.running = false;
    await this.redis.quit();
  }

  private async ensureConsumerGroup() {
    try {
      await this.redis.xgroup(
        'CREATE',
        GOLINK_STREAM_NAMES.COLLECT,
        CONSUMER_GROUP,
        '$',
        'MKSTREAM',
      );
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      if (!msg.includes('BUSYGROUP')) throw err;
    }
  }

  private async poll() {
    while (this.running) {
      try {
        // ioredis' typed overloads don't model GROUP+BLOCK+COUNT+STREAMS together (only
        // BLOCK+STREAMS or COUNT+STREAMS individually), though Redis itself supports it.
        const results = await (this.redis.xreadgroup as (...args: unknown[]) => Promise<unknown>)(
          'GROUP',
          CONSUMER_GROUP,
          CONSUMER_NAME,
          'BLOCK',
          BLOCK_MS,
          'COUNT',
          10,
          'STREAMS',
          GOLINK_STREAM_NAMES.COLLECT,
          '>',
        );

        if (!results) continue;

        for (const [, messages] of results as [string, [string, string[]][]][]) {
          for (const [id, fields] of messages) {
            await this.handleMessage(id, fields);
          }
        }
      } catch (err) {
        if (this.running) {
          this.logger.error('Redis consumer error', err);
          await new Promise((r) => setTimeout(r, 2000));
        }
      }
    }
  }

  private async handleMessage(id: string, fields: string[]) {
    const fieldIndex = fields.indexOf('event');
    const raw = fieldIndex === -1 ? undefined : fields[fieldIndex + 1];
    if (!raw) {
      await this.redis.xack(GOLINK_STREAM_NAMES.COLLECT, CONSUMER_GROUP, id);
      return;
    }

    try {
      const event = JSON.parse(raw) as GolinkDomainEvent;

      if (event.type === GolinkEventType.CollectBillerRailConfigured) {
        await this.handleBillerRailConfigured(event as GolinkDomainEvent<CollectBillerRailConfiguredPayload>);
      }

      await this.redis.xack(GOLINK_STREAM_NAMES.COLLECT, CONSUMER_GROUP, id);
    } catch (err) {
      this.logger.error(`Failed to process message ${id}`, err);
    }
  }

  private async handleBillerRailConfigured(event: GolinkDomainEvent<CollectBillerRailConfiguredPayload>) {
    const p = event.payload;

    const existing = await this.prisma.merchant.findUnique({ where: { collectBillerId: p.billerId } });
    if (existing) {
      await this.prisma.merchant.update({
        where: { id: existing.id },
        data: { name: p.billerName, collectOrganizationId: p.organizationId },
      });
      return;
    }

    // First time we hear about this Biller: create its Transact-side profile. Rail credentials
    // (PSP config) are entered separately by an admin via POST /merchants/:id/psp-configs — this
    // event only syncs which rails the Biller intends to use, not how to execute them.
    const slug = await this.uniqueSlug(`biller-${p.billerCode.toLowerCase()}`);
    await this.prisma.merchant.create({
      data: {
        name: p.billerName,
        slug,
        type: 'BILLER',
        collectBillerId: p.billerId,
        collectOrganizationId: p.organizationId,
      },
    });
  }

  private async uniqueSlug(base: string): Promise<string> {
    let slug = base;
    let suffix = 1;
    while (await this.prisma.merchant.findUnique({ where: { slug } })) {
      slug = `${base}-${suffix++}`;
    }
    return slug;
  }
}
