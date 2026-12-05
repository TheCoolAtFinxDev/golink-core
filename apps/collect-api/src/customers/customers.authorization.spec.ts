import { randomUUID } from 'node:crypto';
import { BadRequestException, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaClient } from '../../generated/prisma';
import { JwtStrategy } from '../auth/jwt.strategy';
import { PrismaService } from '../prisma/prisma.service';
import { CustomersController } from './customers.controller';
import { CustomersService } from './customers.service';

// Opt in with an isolated, migrated local database. Never use DATABASE_URL:
// ordinary unit-test runs must not contact the application's configured database.
const databaseUrl = process.env['COLLECT_AUTHZ_TEST_DATABASE_URL'];
if (databaseUrl) {
  const url = new URL(databaseUrl);
  if (!['127.0.0.1', 'localhost'].includes(url.hostname) || url.pathname !== '/golink_authz_test') {
    throw new Error('Authorization tests require a local golink_authz_test database');
  }
}

(databaseUrl ? describe : describe.skip)('Collect customer authorization (PostgreSQL)', () => {
  const prefix = `authz-${randomUUID()}`;
  const id = (value: string) => `${prefix}-${value}`;
  let prisma: PrismaClient;
  let service: CustomersService;
  let controller: CustomersController;
  let strategy: JwtStrategy;
  const actor = { userId: id('operator') };
  const viewer = { userId: id('viewer') };
  const bank = { bankName: 'Test Bank', accountName: 'Test Customer', accountNumber: '123456' };

  async function cleanup() {
    const scope = { startsWith: prefix };
    await prisma.customerBankAccount.deleteMany({ where: { customer: { id: scope } } });
    await prisma.bill.deleteMany({ where: { id: scope } });
    await prisma.biller.deleteMany({ where: { id: scope } });
    await prisma.customer.deleteMany({ where: { email: { endsWith: `@${prefix}.test` } } });
    await prisma.organizationMembership.deleteMany({ where: { userId: scope } });
    await prisma.organization.deleteMany({ where: { id: scope } });
    await prisma.systemUser.deleteMany({ where: { id: scope } });
  }

  beforeAll(async () => {
    prisma = new PrismaClient({ datasources: { db: { url: databaseUrl } } });
    await prisma.$connect();
    service = new CustomersService(prisma as PrismaService);
    controller = new CustomersController(service);
    strategy = new JwtStrategy(new ConfigService({ JWT_SECRET: 'isolated-test-secret' }), prisma as PrismaService);
  });

  beforeEach(async () => {
    await cleanup();
    await prisma.organization.createMany({ data: ['a', 'b'].map((key) => ({ id: id(key), name: key, code: id(key), type: 'BILLER' as const })) });
    await prisma.systemUser.createMany({ data: ['operator', 'viewer', 'outsider'].map((key) => ({ id: id(key), name: key, email: `${key}@${prefix}.test` })) });
    await prisma.organizationMembership.createMany({ data: [
      { organizationId: id('a'), userId: actor.userId, role: 'OPERATOR' },
      { organizationId: id('a'), userId: viewer.userId, role: 'VIEWER' },
    ] });
    await prisma.customer.createMany({ data: ['a', 'b', 'unassigned'].map((key) => ({
      id: id(`customer-${key}`), email: `${key}@${prefix}.test`, organizationId: key === 'unassigned' ? null : id(key),
    })) });
    await prisma.customerBankAccount.createMany({ data: ['a', 'b'].map((key) => ({ ...bank, id: id(`bank-${key}`), customerId: id(`customer-${key}`) })) });
  });

  afterAll(async () => {
    if (prisma) {
      try { await cleanup(); } finally { await prisma.$disconnect(); }
    }
  });

  it('scopes list results and counts, even with a foreign organization filter', async () => {
    const own = await controller.findAll({ user: actor });
    expect(own.total).toBe(1);
    expect(own.items.map((item) => item.id)).toEqual([id('customer-a')]);
    const foreign = await controller.findAll({ user: actor }, id('b'));
    expect(foreign.total).toBe(0);
    expect(foreign.items).toEqual([]);
  });

  it('denies users without memberships and customers without organizations', async () => {
    expect((await service.findAll({ userId: id('outsider') }, {})).total).toBe(0);
    await expect(service.findOne(actor, id('customer-unassigned'))).rejects.toBeInstanceOf(NotFoundException);
  });

  it('does not disclose a foreign customer by guessed ID', async () => {
    await expect(controller.findOne({ user: actor }, id('customer-b'))).rejects.toBeInstanceOf(NotFoundException);
  });

  it('allows an operator to create and update a customer in their organization', async () => {
    const created = await controller.create({ user: actor }, { email: `created@${prefix}.test`, organizationId: id('a') });
    expect(created.organizationId).toBe(id('a'));
    expect((await controller.update({ user: actor }, created.id, { name: 'Updated' })).name).toBe('Updated');
  });

  it('rejects creation without an organization or in another organization', async () => {
    expect(() => service.create(actor, { email: `new@${prefix}.test`, organizationId: '' })).toThrow(BadRequestException);
    await expect(service.create(actor, { email: `new@${prefix}.test`, organizationId: id('b') })).rejects.toBeInstanceOf(NotFoundException);
    expect(await prisma.customer.count({ where: { email: `new@${prefix}.test` } })).toBe(0);
  });

  it('prevents updates to another organization', async () => {
    await expect(service.update(actor, id('customer-b'), { name: 'Forbidden' })).rejects.toBeInstanceOf(NotFoundException);
    expect((await prisma.customer.findUniqueOrThrow({ where: { id: id('customer-b') } })).name).toBeNull();
  });

  it('allows viewers to read but denies all customer and bank mutations', async () => {
    expect((await service.findOne(viewer, id('customer-a'))).id).toBe(id('customer-a'));
    expect(await service.getBankAccounts(viewer, id('customer-a'))).toHaveLength(1);
    await expect(service.create(viewer, { email: `new@${prefix}.test`, organizationId: id('a') })).rejects.toBeInstanceOf(NotFoundException);
    await expect(service.update(viewer, id('customer-a'), { name: 'Forbidden' })).rejects.toBeInstanceOf(NotFoundException);
    await expect(service.addBankAccount(viewer, id('customer-a'), bank)).rejects.toBeInstanceOf(NotFoundException);
    await expect(service.deleteBankAccount(viewer, id('customer-a'), id('bank-a'))).rejects.toBeInstanceOf(NotFoundException);
  });

  it('allows authorized bank creation/list/deletion through the controller', async () => {
    const created = await controller.addBankAccount({ user: actor }, id('customer-a'), bank);
    expect(await controller.getBankAccounts({ user: actor }, id('customer-a'))).toHaveLength(2);
    await controller.deleteBankAccount({ user: actor }, id('customer-a'), created.id);
    expect(await prisma.customerBankAccount.findUnique({ where: { id: created.id } })).toBeNull();
  });

  it('denies foreign bank access and mismatched parent/account IDs', async () => {
    expect(await service.getBankAccounts(actor, id('customer-b'))).toEqual([]);
    await expect(service.addBankAccount(actor, id('customer-b'), bank)).rejects.toBeInstanceOf(NotFoundException);
    await expect(service.deleteBankAccount(actor, id('customer-b'), id('bank-b'))).rejects.toBeInstanceOf(NotFoundException);
    await expect(service.deleteBankAccount(actor, id('customer-a'), id('bank-b'))).rejects.toBeInstanceOf(NotFoundException);
    expect(await prisma.customerBankAccount.findUnique({ where: { id: id('bank-b') } })).not.toBeNull();
  });

  it('takes membership revocation into account on the next request', async () => {
    await prisma.organizationMembership.updateMany({ where: { userId: actor.userId }, data: { isActive: false } });
    expect((await service.findAll(actor, {})).total).toBe(0);
    await expect(service.update(actor, id('customer-a'), { name: 'Forbidden' })).rejects.toBeInstanceOf(NotFoundException);
  });

  it('rejects inactive organizations and role downgrades', async () => {
    await prisma.organizationMembership.updateMany({ where: { userId: actor.userId }, data: { role: 'VIEWER' } });
    await expect(service.update(actor, id('customer-a'), {})).rejects.toBeInstanceOf(NotFoundException);
    await prisma.organization.update({ where: { id: id('a') }, data: { isActive: false } });
    expect((await service.findAll(actor, {})).total).toBe(0);
  });

  it('rejects inactive/deleted users even with an existing JWT', async () => {
    await prisma.systemUser.update({ where: { id: actor.userId }, data: { isActive: false } });
    await expect(strategy.validate({ sub: actor.userId, email: 'stale@test' })).rejects.toBeInstanceOf(UnauthorizedException);
    expect((await service.findAll(actor, {})).total).toBe(0);
    await expect(strategy.validate({ sub: id('missing'), email: 'stale@test' })).rejects.toBeInstanceOf(UnauthorizedException);
    await expect(strategy.validate({ sub: '', email: 'stale@test' })).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it('ignores organization/role claims and uses current database identity', async () => {
    const resolved = await strategy.validate({ sub: actor.userId, email: 'stale@test', organizationId: id('b'), role: 'OWNER' });
    expect(resolved).toEqual({ userId: actor.userId, email: `operator@${prefix}.test` });
    expect((await service.findAll(resolved, { organizationId: id('b') })).total).toBe(0);
  });

  it('filters nested bills belonging to a different organization', async () => {
    await prisma.biller.create({ data: { id: id('biller-b'), code: id('biller-b'), name: 'B', organizationId: id('b') } });
    await prisma.bill.create({ data: { id: id('bill-b'), externalBillId: id('bill-b'), billerId: id('biller-b'), organizationId: id('b'), customerId: id('customer-a'), amount: 100, currency: 'LSL' } });
    expect((await service.findOne(actor, id('customer-a'))).bills).toEqual([]);
  });
});
