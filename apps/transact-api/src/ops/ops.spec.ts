import { OpsSummaryService } from './ops-summary.service';
import { ReadinessService } from './readiness.service';

const ping = jest.fn();
jest.mock('ioredis', () => ({
  __esModule: true,
  default: jest
    .fn()
    .mockImplementation(() => ({ status: 'ready', on: jest.fn(), connect: jest.fn(), ping, disconnect: jest.fn() })),
}));

describe('ReadinessService', () => {
  const sftp = { verifyConnectivity: jest.fn() };
  const config = { get: (_k: string, d?: string) => d };
  const make = (db: () => Promise<unknown>) =>
    new ReadinessService({ $queryRaw: jest.fn(db) } as never, config as never, sftp as never);

  beforeEach(() => {
    ping.mockReset().mockResolvedValue('PONG');
    sftp.verifyConnectivity.mockReset().mockResolvedValue({ reachable: true });
    delete process.env['CPS_SFTP_MODE'];
  });

  it('is ready when the database and Redis answer', async () => {
    const res = await make(async () => [1]).check();
    expect(res.status).toBe('ready');
    expect(res.checks.cpsSftp.status).toBe('skipped');
  });

  it('is degraded, not unavailable, when only Redis is down', async () => {
    ping.mockRejectedValue(new Error('connect ECONNREFUSED 10.0.0.7:6379'));
    const res = await make(async () => [1]).check();
    expect(res.status).toBe('degraded');
    expect(res.checks.redis).toMatchObject({ status: 'down', error: 'connection refused' });
    expect(JSON.stringify(res)).not.toContain('10.0.0.7');
  });

  it('is unavailable when the database is down, without leaking the error', async () => {
    const res = await make(async () => {
      throw new Error('password authentication failed for user "payfac"');
    }).check();
    expect(res.status).toBe('unavailable');
    expect(res.checks.database.error).toBe('authentication failed');
    expect(JSON.stringify(res)).not.toContain('payfac');
  });

  it('checks CPS SFTP only in real mode, and caches the result', async () => {
    process.env['CPS_SFTP_MODE'] = 'real';
    const svc = make(async () => [1]);
    await svc.check();
    await svc.check();
    expect(sftp.verifyConnectivity).toHaveBeenCalledTimes(1);
  });

  it('reports an SFTP failure as degraded', async () => {
    process.env['CPS_SFTP_MODE'] = 'real';
    sftp.verifyConnectivity.mockRejectedValue(new Error('All configured authentication methods failed'));
    const res = await make(async () => [1]).check();
    expect(res.status).toBe('degraded');
    expect(res.checks.cpsSftp.error).toBe('authentication failed');
  });
});

describe('OpsSummaryService', () => {
  function prismaWith(counts: Partial<Record<string, number>>, oldestOutbox?: Date) {
    const count = (key: string) => jest.fn().mockResolvedValue(counts[key] ?? 0);
    return {
      paymentInstruction: {
        count: jest
          .fn()
          .mockResolvedValueOnce(counts['unresolved'] ?? 0)
          .mockResolvedValueOnce(counts['stale'] ?? 0),
        findFirst: jest.fn().mockResolvedValue(null),
      },
      domainEventOutbox: {
        count: count('outbox'),
        findFirst: jest.fn().mockResolvedValue(oldestOutbox ? { createdAt: oldestOutbox } : null),
      },
      domainEventFailure: { count: count('dead') },
      webhookEvent: {
        count: jest
          .fn()
          .mockResolvedValueOnce(counts['whPending'] ?? 0)
          .mockResolvedValueOnce(counts['whFailed'] ?? 0),
      },
      cpsFileLog: {
        count: jest
          .fn()
          .mockResolvedValueOnce(counts['cpsInbound'] ?? 0)
          .mockResolvedValueOnce(counts['cpsParse'] ?? 0),
      },
      cpsBatch: { count: count('cpsAck') },
      approvalRequest: {
        count: jest
          .fn()
          .mockResolvedValueOnce(counts['approvalsPending'] ?? 0)
          .mockResolvedValueOnce(counts['breakGlass'] ?? 0),
      },
    };
  }

  it('is quiet when nothing needs a person', async () => {
    const res = await new OpsSummaryService(prismaWith({ unresolved: 2 }) as never).summary();
    expect(res.attention).toEqual([]);
    expect(res.payments.unresolved).toBe(2);
  });

  it('puts unacknowledged break-glass actions first, and counts pending approvals', async () => {
    const res = await new OpsSummaryService(prismaWith({ approvalsPending: 2, breakGlass: 1 }) as never).summary();
    expect(res.attention[0]).toMatch(/1 break-glass action/);
    expect(res.attention[1]).toMatch(/2 request\(s\) waiting for a second approver/);
    expect(res.approvals).toEqual({ pending: 2, breakGlassUnacknowledged: 1 });
  });

  it('leads with what needs attention', async () => {
    const prisma = prismaWith(
      { unresolved: 5, stale: 3, dead: 1, whFailed: 2, cpsParse: 1, cpsAck: 1, outbox: 4 },
      new Date(Date.now() - 600_000),
    );
    const res = await new OpsSummaryService(prisma as never).summary();
    expect(res.attention).toHaveLength(6);
    expect(res.attention[0]).toMatch(/3 payment\(s\) unresolved/);
    expect(res.attention.join(' ')).toMatch(/check Redis/);
  });
});
