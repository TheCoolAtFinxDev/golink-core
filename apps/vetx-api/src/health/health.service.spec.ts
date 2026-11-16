import { HealthService, rollUp, summariseError } from './health.service';

describe('HealthService', () => {
  it('is ready when the database answers', async () => {
    const prisma = { $queryRaw: jest.fn().mockResolvedValue([{ '?column?': 1 }]) };
    const result = await new HealthService(prisma as never).readiness();
    expect(result.status).toBe('ready');
    expect(result.dependencies['database']).toMatchObject({ status: 'up', required: true });
  });

  it('is unavailable when the database is down, without leaking the driver message', async () => {
    const prisma = {
      $queryRaw: jest.fn().mockRejectedValue(new Error("Can't reach database server at `pg:5432` user payfac")),
    };
    const result = await new HealthService(prisma as never).readiness();
    expect(result.status).toBe('unavailable');
    expect(result.dependencies['database'].error).toBe('connection refused');
    expect(JSON.stringify(result)).not.toMatch(/pg:5432|payfac/);
  });

  it('rolls optional failures up to degraded', () => {
    expect(
      rollUp({
        database: { status: 'up', required: true },
        vision: { status: 'down', required: false },
      }),
    ).toBe('degraded');
  });

  it('summarises unknown errors generically', () => {
    expect(summariseError(new Error('something odd at 10.0.0.4'))).toBe('unavailable');
  });
});
