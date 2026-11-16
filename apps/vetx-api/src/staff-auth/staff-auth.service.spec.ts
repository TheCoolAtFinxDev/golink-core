import * as bcrypt from 'bcrypt';
import { HttpException, UnauthorizedException } from '@nestjs/common';
import { LOCKOUT_MINUTES, MAX_FAILED_LOGINS, StaffAuthService } from './staff-auth.service';

function setup(overrides: Record<string, unknown> = {}) {
  const user = {
    id: 'u1',
    email: 'staff@golink.co.ls',
    passwordHash: bcrypt.hashSync('correct horse battery', 4),
    isActive: true,
    isSuperAdmin: false,
    failedLoginCount: 0,
    lockedUntil: null as Date | null,
    ...overrides,
  };
  const prisma = {
    vetxSystemUser: {
      findUnique: jest.fn(async () => ({ ...user })),
      update: jest.fn(async ({ data }: { data: Record<string, unknown> }) => {
        for (const [k, v] of Object.entries(data)) if (v !== undefined) (user as Record<string, unknown>)[k] = v;
        return user;
      }),
    },
  };
  const jwt = { sign: jest.fn(() => 'token') };
  return { user, prisma, service: new StaffAuthService(prisma as never, jwt as never) };
}

describe('StaffAuthService.login', () => {
  it('issues a token and clears failure state on success', async () => {
    const { service, user } = setup({ failedLoginCount: 3 });
    await expect(service.login('Staff@golink.co.ls', 'correct horse battery')).resolves.toEqual({ accessToken: 'token' });
    expect(user.failedLoginCount).toBe(0);
  });

  it(`locks the account after ${MAX_FAILED_LOGINS} failures, even for the right password`, async () => {
    const { service, user } = setup();
    const now = new Date('2026-11-16T12:00:00Z');
    for (let i = 0; i < MAX_FAILED_LOGINS; i++) {
      await expect(service.login(user.email, 'wrong', now)).rejects.toBeInstanceOf(UnauthorizedException);
    }
    expect(user.lockedUntil?.getTime()).toBe(now.getTime() + LOCKOUT_MINUTES * 60_000);
    await expect(service.login(user.email, 'correct horse battery', now)).rejects.toBeInstanceOf(HttpException);

    const later = new Date(now.getTime() + (LOCKOUT_MINUTES + 1) * 60_000);
    await expect(service.login(user.email, 'correct horse battery', later)).resolves.toEqual({ accessToken: 'token' });
  });

  it('gives the same answer for an unknown email', async () => {
    const { service, prisma } = setup();
    prisma.vetxSystemUser.findUnique.mockResolvedValueOnce(null as never);
    await expect(service.login('nobody@example.com', 'x')).rejects.toThrow('Invalid credentials');
  });
});
