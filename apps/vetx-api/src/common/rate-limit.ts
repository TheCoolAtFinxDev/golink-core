import {
  CanActivate,
  ExecutionContext,
  HttpException,
  HttpStatus,
  Injectable,
  OnModuleDestroy,
  SetMetadata,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Request, Response } from 'express';

export interface RateLimitRule {
  /** Name of the counter; rules with the same bucket share it. */
  bucket: string;
  limit: number;
  windowSec: number;
  /** What the counter is keyed by. */
  by: 'ip' | 'apiKey';
}

const RULES_KEY = 'vetx:rateLimit';
const SKIP_KEY = 'vetx:rateLimitSkip';

/** Extra, tighter limits for a route (on top of the defaults). */
export const RateLimit = (...rules: RateLimitRule[]) => SetMetadata(RULES_KEY, rules);
export const SkipRateLimit = () => SetMetadata(SKIP_KEY, true);

/** Per-IP ceiling for every route, and per-API-key ceiling for machine callers. */
export const DEFAULT_RULES: RateLimitRule[] = [
  { bucket: 'ip', limit: Number(process.env['RATE_LIMIT_IP_PER_MIN'] ?? 600), windowSec: 60, by: 'ip' },
  { bucket: 'apiKey', limit: Number(process.env['RATE_LIMIT_KEY_PER_MIN'] ?? 1200), windowSec: 60, by: 'apiKey' },
];

/** For credential-guessing targets: login, OIDC callback, invite acceptance. */
export const AUTH_RULE: RateLimitRule = { bucket: 'auth', limit: 10, windowSec: 60, by: 'ip' };

type Window = { count: number; resetAt: number };

/**
 * Fixed-window counters held in memory. VetX runs as a single instance in the
 * sandbox; a second instance would need a shared store (Redis) here.
 */
export class RateLimitStore {
  private readonly windows = new Map<string, Window>();

  hit(key: string, windowSec: number, now = Date.now()): Window {
    let win = this.windows.get(key);
    if (!win || win.resetAt <= now) {
      win = { count: 0, resetAt: now + windowSec * 1000 };
      this.windows.set(key, win);
    }
    win.count += 1;
    return win;
  }

  sweep(now = Date.now()) {
    for (const [key, win] of this.windows) if (win.resetAt <= now) this.windows.delete(key);
  }

  get size() {
    return this.windows.size;
  }
}

@Injectable()
export class RateLimitGuard implements CanActivate, OnModuleDestroy {
  readonly store = new RateLimitStore();
  private readonly sweeper = setInterval(() => this.store.sweep(), 60_000);

  constructor(private readonly reflector: Reflector) {
    this.sweeper.unref();
  }

  onModuleDestroy() {
    clearInterval(this.sweeper);
  }

  canActivate(context: ExecutionContext): boolean {
    const targets = [context.getHandler(), context.getClass()];
    if (this.reflector.getAllAndOverride<boolean>(SKIP_KEY, targets)) return true;
    const routeRules = this.reflector.getAllAndOverride<RateLimitRule[]>(RULES_KEY, targets) ?? [];

    const req = context.switchToHttp().getRequest<Request>();
    const res = context.switchToHttp().getResponse<Response>();
    const now = Date.now();

    let tightest: { rule: RateLimitRule; win: Window } | undefined;
    for (const rule of [...DEFAULT_RULES, ...routeRules]) {
      const subject = rule.by === 'ip' ? req.ip ?? 'unknown' : apiKeyId(req);
      if (!subject) continue;
      const win = this.store.hit(`${rule.bucket}:${subject}`, rule.windowSec, now);
      const remaining = Math.max(0, rule.limit - win.count);
      if (!tightest || remaining < Math.max(0, tightest.rule.limit - tightest.win.count)) tightest = { rule, win };
      if (win.count > rule.limit) {
        const retryAfter = Math.max(1, Math.ceil((win.resetAt - now) / 1000));
        res.setHeader('Retry-After', String(retryAfter));
        throw new HttpException(
          { message: `Too many requests; retry in ${retryAfter}s`, code: 'rate_limited', retryAfter },
          HttpStatus.TOO_MANY_REQUESTS,
        );
      }
    }
    if (tightest) {
      res.setHeader('RateLimit-Limit', String(tightest.rule.limit));
      res.setHeader('RateLimit-Remaining', String(Math.max(0, tightest.rule.limit - tightest.win.count)));
      res.setHeader('RateLimit-Reset', String(Math.ceil((tightest.win.resetAt - now) / 1000)));
    }
    return true;
  }
}

// Keyed by the key's public prefix (chars 9–17), never the secret itself.
function apiKeyId(req: Request): string | undefined {
  const key = req.headers['x-api-key'];
  return typeof key === 'string' && key.length >= 17 ? key.slice(0, 17) : undefined;
}
