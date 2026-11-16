import { Injectable, Logger, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';
import { PrismaService } from '../prisma/prisma.service';
import { CpsSftpService } from '../psp/cps/cps-sftp.service';

export type CheckStatus = 'up' | 'down' | 'skipped';
export interface DependencyCheck {
  status: CheckStatus;
  required: boolean;
  latencyMs?: number;
  checkedAt: string;
  error?: string;
}

const CHECK_TIMEOUT_MS = 3000;
// Logging in to the bank's SFTP on every probe would be heavy and could trip
// its limits; a recent result is good enough for readiness.
const SFTP_CACHE_MS = 5 * 60 * 1000;

/**
 * Readiness for load balancers and operators. Only the database is required:
 * without Redis committed events wait safely in the outbox, and a bank-side
 * SFTP problem must not make the API look down. Errors are summarised —
 * no hostnames, credentials or stack traces leave this service.
 */
@Injectable()
export class ReadinessService implements OnModuleDestroy {
  private readonly logger = new Logger(ReadinessService.name);
  private redis?: Redis;
  private sftpCache?: { at: number; check: DependencyCheck };

  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
    private readonly sftp: CpsSftpService,
  ) {}

  async onModuleDestroy() {
    this.redis?.disconnect();
  }

  async check() {
    const [database, redis, cpsSftp] = await Promise.all([this.database(), this.redisCheck(), this.sftpCheck()]);
    const checks = { database, redis, cpsSftp };
    const requiredDown = Object.values(checks).some((c) => c.required && c.status === 'down');
    const anyDown = Object.values(checks).some((c) => c.status === 'down');
    return { status: requiredDown ? 'unavailable' : anyDown ? 'degraded' : 'ready', checks } as const;
  }

  private database(): Promise<DependencyCheck> {
    return timed(true, async () => {
      await this.prisma.$queryRaw`SELECT 1`;
    });
  }

  private redisCheck(): Promise<DependencyCheck> {
    return timed(false, async () => {
      this.redis ??= new Redis(this.config.get<string>('REDIS_URL', 'redis://localhost:6379'), {
        lazyConnect: true,
        maxRetriesPerRequest: 1,
        enableOfflineQueue: false,
        connectTimeout: CHECK_TIMEOUT_MS,
        commandTimeout: CHECK_TIMEOUT_MS,
      });
      this.redis.on('error', () => undefined); // reported through the check, not as noise
      if (this.redis.status === 'wait' || this.redis.status === 'end') await this.redis.connect();
      if ((await this.redis.ping()) !== 'PONG') throw new Error('unexpected PING reply');
    });
  }

  private async sftpCheck(): Promise<DependencyCheck> {
    if (process.env['CPS_SFTP_MODE'] !== 'real') {
      return { status: 'skipped', required: false, checkedAt: new Date().toISOString() };
    }
    if (this.sftpCache && Date.now() - this.sftpCache.at < SFTP_CACHE_MS) return this.sftpCache.check;
    const check = await timed(false, async () => {
      const res = await this.sftp.verifyConnectivity();
      if (!res.reachable) throw new Error('not configured');
    });
    this.sftpCache = { at: Date.now(), check };
    if (check.status === 'down') this.logger.warn(`CPS SFTP readiness check failed: ${check.error}`);
    return check;
  }
}

async function timed(required: boolean, work: () => Promise<void>): Promise<DependencyCheck> {
  const started = Date.now();
  try {
    await Promise.race([
      work(),
      new Promise((_, reject) => setTimeout(() => reject(new Error('timed out')), CHECK_TIMEOUT_MS * 2)),
    ]);
    return { status: 'up', required, latencyMs: Date.now() - started, checkedAt: new Date().toISOString() };
  } catch (err) {
    return {
      status: 'down',
      required,
      latencyMs: Date.now() - started,
      checkedAt: new Date().toISOString(),
      error: summarise(err),
    };
  }
}

// Keep the reason, drop anything that could identify infrastructure.
function summarise(err: unknown): string {
  const msg = err instanceof Error ? err.message : String(err);
  if (/timed? ?out|ETIMEDOUT/i.test(msg)) return 'timed out';
  if (/ECONNREFUSED/i.test(msg)) return 'connection refused';
  if (/auth|NOAUTH|WRONGPASS|permission|password/i.test(msg)) return 'authentication failed';
  if (/ENOTFOUND|EAI_AGAIN/i.test(msg)) return 'host not found';
  return 'unavailable';
}
