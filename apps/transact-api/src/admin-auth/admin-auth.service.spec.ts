import { ForbiddenException } from '@nestjs/common';
import { AdminAuthService } from './admin-auth.service';

describe('AdminAuthService.createAdmin (unauthenticated seed endpoint)', () => {
  const prisma = {
    systemUser: { count: jest.fn(), findUnique: jest.fn(), create: jest.fn() },
    permission: { upsert: jest.fn(), findUnique: jest.fn() },
    systemRole: { upsert: jest.fn() },
    rolePermission: { upsert: jest.fn() },
  };
  const service = new AdminAuthService(prisma as never, {} as never);

  beforeEach(() => jest.clearAllMocks());

  it('refuses once any user exists, so nobody can mint a super admin over the API', async () => {
    prisma.systemUser.count.mockResolvedValue(1);
    await expect(service.createAdmin('attacker@example.com', 'X', 'password123')).rejects.toBeInstanceOf(ForbiddenException);
    expect(prisma.systemUser.create).not.toHaveBeenCalled();
  });

  it('creates the first super admin on an empty system', async () => {
    prisma.systemUser.count.mockResolvedValue(0);
    prisma.systemUser.findUnique.mockResolvedValue(null);
    prisma.systemRole.upsert.mockResolvedValue({ id: 'r' });
    prisma.permission.findUnique.mockResolvedValue(null);
    prisma.systemUser.create.mockResolvedValue({ id: 'u', email: 'owner@golink.co.ls', name: 'Owner' });
    await expect(service.createAdmin('Owner@golink.co.ls', 'Owner', 'password123')).resolves.toEqual({ id: 'u', email: 'owner@golink.co.ls', name: 'Owner' });
    expect(prisma.systemUser.create).toHaveBeenCalledWith(expect.objectContaining({ data: expect.objectContaining({ isSuperAdmin: true }) }));
  });
});
