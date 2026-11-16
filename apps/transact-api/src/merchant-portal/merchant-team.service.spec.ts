import { BadRequestException, ConflictException, NotFoundException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { MerchantAuthService } from '../merchant-auth/merchant-auth.service';
import { MerchantTeamService } from './merchant-team.service';

// jose is ESM-only; the invite path doesn't use it.
jest.mock('jose', () => ({ createRemoteJWKSet: jest.fn(), jwtVerify: jest.fn() }));

const actor = { id: 'u1', merchantId: 'm1', email: 'admin@a.co', name: 'Admin', role: 'ADMIN' as const };

function setup(member: Record<string, unknown> | null, activeAdmins = 2) {
  const tx = {
    $executeRaw: jest.fn(),
    merchantUser: {
      count: jest.fn().mockResolvedValue(activeAdmins),
      update: jest.fn().mockResolvedValue({ id: 'u2' }),
    },
  };
  const prisma = {
    merchantUser: { findFirst: jest.fn().mockResolvedValue(member), findMany: jest.fn() },
    $transaction: jest.fn((fn: (t: typeof tx) => unknown) => fn(tx)),
  };
  return { tx, prisma, service: new MerchantTeamService(prisma as never, { invite: jest.fn() } as never) };
}

describe('MerchantTeamService.update', () => {
  const other = { id: 'u2', merchantId: 'm1', role: 'ADMIN', status: 'ACTIVE' };

  it("can't reach another merchant's member", async () => {
    const { prisma, service } = setup(null);
    await expect(service.update(actor, 'u9', { role: 'VIEWER' })).rejects.toThrow(NotFoundException);
    expect(prisma.merchantUser.findFirst.mock.calls[0][0].where).toEqual({ id: 'u9', merchantId: 'm1' });
  });

  it('refuses changes to yourself', async () => {
    const { service } = setup({ ...other, id: 'u1' });
    await expect(service.update(actor, 'u1', { role: 'VIEWER' })).rejects.toThrow(BadRequestException);
  });

  it('keeps at least one active admin', async () => {
    const { service, tx } = setup(other, 1);
    await expect(service.update(actor, 'u2', { status: 'DISABLED' })).rejects.toThrow(ConflictException);
    expect(tx.$executeRaw).toHaveBeenCalled();
    expect(tx.merchantUser.update).not.toHaveBeenCalled();
  });

  it('demotes an admin when another remains', async () => {
    const { service, tx } = setup(other, 2);
    await service.update(actor, 'u2', { role: 'VIEWER' });
    expect(tx.merchantUser.update.mock.calls[0][0].data).toEqual({ role: 'VIEWER' });
  });

  it("doesn't count admins when promoting or changing a viewer", async () => {
    const { service, tx } = setup({ ...other, role: 'VIEWER' }, 1);
    await service.update(actor, 'u2', { role: 'ADMIN' });
    expect(tx.merchantUser.count).not.toHaveBeenCalled();
  });

  it("won't force-activate a pending invite", async () => {
    const { service } = setup({ ...other, role: 'VIEWER', status: 'PENDING' });
    await expect(service.update(actor, 'u2', { status: 'ACTIVE' })).rejects.toThrow(/accepting their invite/);
  });
});

describe('MerchantAuthService.invite', () => {
  const config = { get: (_k: string, d?: string) => d } as never;
  const jwt = new JwtService({ secret: 'x'.repeat(64) });

  it("refuses to take over another merchant's pending invite", async () => {
    const prisma = {
      merchant: { findUnique: jest.fn().mockResolvedValue({ id: 'm1' }) },
      merchantUser: {
        findUnique: jest.fn().mockResolvedValue({ id: 'u5', merchantId: 'm2', status: 'PENDING' }),
        upsert: jest.fn(),
      },
    };
    const auth = new MerchantAuthService(prisma as never, jwt, config);
    await expect(auth.invite({ merchantId: 'm1', email: 'x@y.co', name: 'X' })).rejects.toThrow(/another merchant/);
    expect(prisma.merchantUser.upsert).not.toHaveBeenCalled();
  });

  it('records who sent the invite', async () => {
    const prisma = {
      merchant: { findUnique: jest.fn().mockResolvedValue({ id: 'm1' }) },
      merchantUser: {
        findUnique: jest.fn().mockResolvedValue(null),
        upsert: jest.fn().mockResolvedValue({ id: 'u6', email: 'x@y.co' }),
      },
    };
    const auth = new MerchantAuthService(prisma as never, jwt, config);
    const res = await auth.invite({ merchantId: 'm1', email: 'X@Y.co', name: 'X' }, 'u1');
    expect(prisma.merchantUser.upsert.mock.calls[0][0].create).toMatchObject({
      email: 'x@y.co',
      invitedByUserId: 'u1',
    });
    expect(res.inviteUrl).toContain('/accept-invite?token=');
  });
});
