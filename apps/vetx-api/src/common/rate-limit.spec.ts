import { HttpException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AUTH_RULE, RateLimitGuard, RateLimitStore } from './rate-limit';

function context(req: Record<string, unknown>, rules?: unknown) {
  const headers: Record<string, string> = {};
  const res = { setHeader: (k: string, v: string) => (headers[k] = v) };
  const reflector = { getAllAndOverride: (key: string) => (key === 'vetx:rateLimit' ? rules : undefined) };
  const ctx = {
    getHandler: () => null,
    getClass: () => null,
    switchToHttp: () => ({ getRequest: () => ({ headers: {}, ...req }), getResponse: () => res }),
  };
  return { ctx: ctx as never, headers, reflector: reflector as unknown as Reflector };
}

describe('RateLimitGuard', () => {
  it('allows up to the route limit per IP, then 429s with Retry-After', () => {
    const { ctx, headers, reflector } = context({ ip: '203.0.113.7' }, [AUTH_RULE]);
    const guard = new RateLimitGuard(reflector);
    for (let i = 0; i < AUTH_RULE.limit; i++) expect(guard.canActivate(ctx)).toBe(true);
    expect(headers['RateLimit-Remaining']).toBe('0');
    try {
      guard.canActivate(ctx);
      fail('expected 429');
    } catch (err) {
      expect((err as HttpException).getStatus()).toBe(429);
      expect(Number(headers['Retry-After'])).toBeGreaterThan(0);
    }
    guard.onModuleDestroy();
  });

  it('counts each IP separately', () => {
    const guard = new RateLimitGuard(context({}).reflector);
    const a = context({ ip: '203.0.113.1' }, [AUTH_RULE]);
    const b = context({ ip: '203.0.113.2' }, [AUTH_RULE]);
    const g = new RateLimitGuard(a.reflector);
    for (let i = 0; i < AUTH_RULE.limit; i++) g.canActivate(a.ctx);
    expect(() => g.canActivate(a.ctx)).toThrow(HttpException);
    expect(g.canActivate(b.ctx)).toBe(true);
    guard.onModuleDestroy();
    g.onModuleDestroy();
  });

  it('keys API-key buckets by the public prefix, never the full secret', () => {
    const { ctx, reflector } = context({ ip: '203.0.113.9', headers: { 'x-api-key': 'vtx_test_ABCDEFGHsecretsecret' } });
    const guard = new RateLimitGuard(reflector);
    guard.canActivate(ctx);
    const keys = [...(guard.store as unknown as { windows: Map<string, unknown> }).windows.keys()];
    expect(keys).toContain('apiKey:vtx_test_ABCDEFGH');
    expect(keys.join()).not.toContain('secret');
    guard.onModuleDestroy();
  });
});

describe('RateLimitStore', () => {
  it('resets a window once it expires and sweeps it', () => {
    const store = new RateLimitStore();
    store.hit('k', 60, 0);
    store.hit('k', 60, 1000);
    expect(store.hit('k', 60, 2000).count).toBe(3);
    expect(store.hit('k', 60, 61_000).count).toBe(1);
    store.sweep(200_000);
    expect(store.size).toBe(0);
  });
});
