import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

export type DependencyState = { status: 'up' | 'down'; required: boolean; latencyMs?: number; error?: string };

export type Readiness = {
  status: 'ready' | 'degraded' | 'unavailable';
  checkedAt: string;
  dependencies: Record<string, DependencyState>;
};

const DB_TIMEOUT_MS = 3000;

/**
 * Required dependencies down → "unavailable" (503); optional ones down →
 * "degraded". Failure reasons are summarised, never raw driver messages
 * (those can carry hostnames or credentials).
 */
@Injectable()
export class HealthService {
  constructor(private readonly prisma: PrismaService) {}

  async readiness(): Promise<Readiness> {
    const dependencies: Record<string, DependencyState> = {
      database: await this.checkDatabase(),
    };
    return { status: rollUp(dependencies), checkedAt: new Date().toISOString(), dependencies };
  }

  private async checkDatabase(): Promise<DependencyState> {
    const started = Date.now();
    try {
      await withTimeout(this.prisma.$queryRaw`SELECT 1`, DB_TIMEOUT_MS);
      return { status: 'up', required: true, latencyMs: Date.now() - started };
    } catch (err) {
      return { status: 'down', required: true, error: summariseError(err) };
    }
  }
}

export function rollUp(deps: Record<string, DependencyState>): Readiness['status'] {
  const down = Object.values(deps).filter((d) => d.status === 'down');
  if (down.some((d) => d.required)) return 'unavailable';
  return down.length ? 'degraded' : 'ready';
}

export function summariseError(err: unknown): string {
  const text = err instanceof Error ? `${err.name} ${err.message}` : String(err);
  if (/timed out/i.test(text)) return 'timed out';
  if (/ECONNREFUSED|Can't reach|connect/i.test(text)) return 'connection refused';
  if (/authentication|password/i.test(text)) return 'authentication failed';
  return 'unavailable';
}

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  let timer: NodeJS.Timeout;
  return Promise.race([
    promise.finally(() => clearTimeout(timer)),
    new Promise<T>((_, reject) => {
      timer = setTimeout(() => reject(new Error('timed out')), ms);
    }),
  ]);
}
