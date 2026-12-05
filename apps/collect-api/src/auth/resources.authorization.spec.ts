import { randomUUID } from 'node:crypto';
import { BadGatewayException, BadRequestException, ConflictException, ForbiddenException, NotFoundException } from '@nestjs/common';
import type { INestApplication } from '@nestjs/common';
import { ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { PassportModule } from '@nestjs/passport';
import { JwtService } from '@nestjs/jwt';
import { JwtStrategy } from './jwt.strategy';
import { ConfigService } from '@nestjs/config';
import { PrismaClient } from '../../generated/prisma';
import { PrismaService } from '../prisma/prisma.service';
import { BillsService } from '../bills/bills.service';
import { BillsController } from '../bills/bills.controller';
import { BillersService } from '../bill-sources/billers.service';
import { BillersController } from '../bill-sources/billers.controller';
import { BillDiscoveryService } from '../bill-sources/bill-discovery.service';
import { OrganizationsService } from '../organizations/organizations.service';
import { OrganizationsController } from '../organizations/organizations.controller';
import { PaymentsService } from '../payments/payments.service';
import { PaymentsController } from '../payments/payments.controller';
import { KycCasesService } from '../kyc/kyc-cases.service';
import { KycCasesController } from '../kyc/kyc-cases.controller';

const databaseUrl = process.env['COLLECT_AUTHZ_TEST_DATABASE_URL'];
if (databaseUrl) {
  const url = new URL(databaseUrl);
  if (!['127.0.0.1', 'localhost'].includes(url.hostname) || url.pathname !== '/golink_authz_test') {
    throw new Error('Authorization tests require a local golink_authz_test database');
  }
}

(databaseUrl ? describe : describe.skip)('Collect resource isolation (PostgreSQL)', () => {
  const prefix = `resources-${randomUUID()}`;
  const id = (value: string) => `${prefix}-${value}`;
  const actor = { userId: id('operator') };
  const viewer = { userId: id('viewer') };
  let prisma: PrismaClient;
  let app: INestApplication;
  let baseUrl: string;
  const request = globalThis.fetch.bind(globalThis);
  const jwt = new JwtService({ secret: 'resource-http-test-secret' });
  let bills: BillsService;
  let billers: BillersService;
  let discovery: BillDiscoveryService;
  let organizations: OrganizationsService;
  let payments: PaymentsService;
  let kyc: KycCasesService;
  let fetchMock: jest.SpyInstance;
  const provider = { queryBill: jest.fn() };
  const config = new ConfigService({
    JWT_SECRET: 'resource-http-test-secret',
    TRANSACT_API_URL: 'https://transact.invalid/api', TRANSACT_INTERNAL_API_KEY: 'test-only',
    VETX_API_URL: 'https://vetx.invalid', VETX_API_KEY: 'test-only',
  });
  const billInput = () => ({ externalBillId: id('new-bill'), organizationId: id('a'), billerId: id('biller-a'), customerId: id('customer-a'), amount: 1000, currency: 'LSL' });

  async function cleanup() {
    const starts = { startsWith: prefix };
    await prisma.paymentProjection.deleteMany({ where: { id: starts } });
    await prisma.bill.deleteMany({ where: { externalBillId: starts } });
    await prisma.billSourceConfig.deleteMany({ where: { biller: { code: starts } } });
    await prisma.billerCollectionRailConfig.deleteMany({ where: { biller: { code: starts } } });
    await prisma.biller.deleteMany({ where: { code: starts } });
    await prisma.customer.deleteMany({ where: { id: starts } });
    await prisma.organizationMembership.deleteMany({ where: { userId: starts } });
    await prisma.organization.deleteMany({ where: { code: starts } });
    await prisma.systemUser.deleteMany({ where: { id: starts } });
    await prisma.permissionGrant.deleteMany({ where: { permissionId: starts } });
    await prisma.permission.deleteMany({ where: { id: starts } });
  }

  beforeAll(async () => {
    prisma = new PrismaClient({ datasources: { db: { url: databaseUrl } } });
    await prisma.$connect();
    const db = prisma as PrismaService;
    bills = new BillsService(db, config);
    billers = new BillersService(db);
    discovery = new BillDiscoveryService(db, { get: () => provider } as never);
    organizations = new OrganizationsService(db);
    payments = new PaymentsService(db);
    kyc = new KycCasesService(config, db);
    const module = await Test.createTestingModule({
      imports: [PassportModule.register({ defaultStrategy: 'jwt' })],
      controllers: [BillsController, BillersController, OrganizationsController, PaymentsController, KycCasesController],
      providers: [
        JwtStrategy,
        { provide: ConfigService, useValue: config }, { provide: PrismaService, useValue: db },
        { provide: BillsService, useValue: bills }, { provide: BillersService, useValue: billers },
        { provide: BillDiscoveryService, useValue: discovery }, { provide: OrganizationsService, useValue: organizations },
        { provide: PaymentsService, useValue: payments }, { provide: KycCasesService, useValue: kyc },
      ],
    }).compile();
    app = module.createNestApplication();
    app.setGlobalPrefix('api');
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
    await app.listen(0, '127.0.0.1');
    baseUrl = await app.getUrl();
  });

  beforeEach(async () => {
    await cleanup();
    provider.queryBill.mockReset();
    fetchMock = jest.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('Unexpected external request'));
    await prisma.organization.createMany({ data: ['a', 'b', 'internal'].map(key => ({ id: id(key), code: id(key), name: key, type: key === 'internal' ? 'INTERNAL' : 'BILLER' })) });
    await prisma.systemUser.createMany({ data: ['operator', 'viewer', 'admin', 'outsider'].map(key => ({ id: id(key), name: key, email: `${key}@${prefix}.test` })) });
    await prisma.organizationMembership.createMany({ data: [
      { userId: actor.userId, organizationId: id('a'), role: 'OPERATOR' },
      { userId: viewer.userId, organizationId: id('a'), role: 'VIEWER' },
      { userId: id('admin'), organizationId: id('internal'), role: 'ADMIN' },
    ] });
    for (const key of ['a', 'b']) {
      await prisma.customer.create({ data: { id: id(`customer-${key}`), email: `${key}@${prefix}.test`, organizationId: id(key), name: `Customer ${key}` } });
      await prisma.biller.create({ data: { id: id(`biller-${key}`), code: id(`biller-${key}`), name: key, organizationId: id(key) } });
      await prisma.bill.create({ data: { id: id(`bill-${key}`), externalBillId: id(`bill-${key}`), organizationId: id(key), billerId: id(`biller-${key}`), customerId: id(`customer-${key}`), amount: 1000, currency: 'LSL', collectionRail: 'MPESA' } });
      await prisma.paymentProjection.create({ data: { id: id(`payment-${key}`), transactPaymentId: id(`transact-${key}`), billId: id(`bill-${key}`), merchantId: id(`merchant-${key}`), amount: 1000, currency: 'LSL', status: 'SUCCEEDED', rail: 'MPESA', occurredAt: new Date() } });
    }
    await prisma.paymentProjection.create({ data: { id: id('orphan-payment'), transactPaymentId: id('orphan-transact'), merchantId: id('merchant-a'), amount: 1000, currency: 'LSL', status: 'PENDING', rail: 'MPESA', occurredAt: new Date() } });
  });
  afterEach(() => fetchMock?.mockRestore());
  afterAll(async () => {
    if (app) await app.close();
    if (prisma) { try { await cleanup(); } finally { await prisma.$disconnect(); } }
  });

  it('enforces JWT and organization scope through the actual HTTP routes', async () => {
    const headers = { Authorization: `Bearer ${jwt.sign({ sub: actor.userId })}` };
    for (const path of ['bills', 'billers', 'organizations', 'payments', 'kyc-cases']) {
      const denied = await request(`${baseUrl}/api/${path}`);
      expect(denied.status).toBe(401);
      await denied.text();
    }
    for (const path of [`bills/${id('bill-b')}`, `billers/${id('biller-b')}`, `organizations/${id('b')}`, `payments/${id('payment-b')}`]) {
      const response = await request(`${baseUrl}/api/${path}`, { headers });
      expect(response.status).toBe(404);
      await response.text();
    }
    const list = await request(`${baseUrl}/api/bills`, { headers });
    expect(list.status).toBe(200);
    expect(await list.json()).toMatchObject({ total: 1 });
    const kycResponse = await request(`${baseUrl}/api/kyc-cases?externalRef=${id('customer-b')}`, { headers });
    expect(kycResponse.status).toBe(404);
    await kycResponse.text();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('denies viewer writes and revoked JWTs through HTTP without external side effects', async () => {
    const token = jwt.sign({ sub: viewer.userId });
    const headers = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };
    for (const path of [`bills/${id('bill-a')}/payments`, `billers/${id('biller-a')}/bills/discover`]) {
      const response = await request(`${baseUrl}/api/${path}`, { method: 'POST', headers, body: '{}' });
      expect(response.status).toBe(404);
      await response.text();
    }
    await prisma.systemUser.update({ where: { id: viewer.userId }, data: { isActive: false } });
    const response = await request(`${baseUrl}/api/bills`, { headers });
    expect(response.status).toBe(401);
    await response.text();
    expect(fetchMock).not.toHaveBeenCalled();
    expect(provider.queryBill).not.toHaveBeenCalled();
  });

  it('scopes all list totals and rejects foreign detail IDs through controllers', async () => {
    const req = { user: actor };
    const bc = new BillsController(bills);
    const oc = new OrganizationsController(organizations);
    const pc = new PaymentsController(payments);
    const brc = new BillersController(billers, discovery);
    expect((await bc.findAll(req)).total).toBe(1);
    expect((await bc.findAll(req, id('b'))).items).toEqual([]);
    expect((await oc.findAll(req)).total).toBe(1);
    expect((await pc.findAll(req)).total).toBe(1);
    expect((await pc.findAll(req, id('bill-b'))).total).toBe(0);
    expect((await brc.findAll(req)).total).toBe(1);
    expect((await brc.findAll(req, id('b'))).total).toBe(0);
    for (const op of [bc.findOne(req, id('bill-b')), bc.findByExternalId(req, id('bill-b')), oc.findOne(req, id('b')), pc.findOne(req, id('payment-b')), brc.findOne(req, id('biller-b'))]) {
      await expect(op).rejects.toBeInstanceOf(NotFoundException);
    }
    expect(await oc.findBillers(req, id('b'))).toEqual([]);
    await expect(pc.findOne(req, id('orphan-payment'))).rejects.toBeInstanceOf(NotFoundException);
  });

  it('allows authorized bill creation, external lookup and status updates', async () => {
    const controller = new BillsController(bills);
    const saved = await controller.create({ user: actor }, billInput());
    expect((await controller.findByExternalId({ user: actor }, saved.externalBillId)).id).toBe(saved.id);
    expect((await controller.updateStatus({ user: actor }, saved.id, { status: 'CANCELED' })).status).toBe('CANCELED');
  });

  it('rejects foreign organization, biller and customer connections, even for multi-org users', async () => {
    await prisma.organizationMembership.create({ data: { userId: actor.userId, organizationId: id('b'), role: 'OPERATOR' } });
    await expect(bills.create(actor, { ...billInput(), billerId: id('biller-b') })).rejects.toBeInstanceOf(NotFoundException);
    await expect(bills.create(actor, { ...billInput(), customerId: id('customer-b') })).rejects.toBeInstanceOf(NotFoundException);
    await prisma.organizationMembership.delete({ where: { organizationId_userId: { organizationId: id('b'), userId: actor.userId } } });
    await expect(bills.create(actor, { ...billInput(), organizationId: id('b'), billerId: id('biller-b'), customerId: id('customer-b') })).rejects.toBeInstanceOf(NotFoundException);
    expect(await prisma.bill.count({ where: { externalBillId: id('new-bill') } })).toBe(0);
  });

  it('denies foreign and viewer mutations before payments, events or provider requests', async () => {
    for (const [user, key] of [[actor, 'b'], [viewer, 'a']] as const) {
      await expect(bills.updateStatus(user, id(`bill-${key}`), 'PAID')).rejects.toBeInstanceOf(NotFoundException);
      await expect(new BillsController(bills).createPayment({ user }, id(`bill-${key}`), {})).rejects.toBeInstanceOf(NotFoundException);
      await expect(billers.upsertSourceConfig(user, id(`biller-${key}`), { method: 'QUERY_API', config: {} })).rejects.toBeInstanceOf(NotFoundException);
      await expect(billers.upsertRailConfig(user, id(`biller-${key}`), { rail: 'MPESA' })).rejects.toBeInstanceOf(NotFoundException);
      await expect(discovery.discoverBill(user, id(`biller-${key}`), {})).rejects.toBeInstanceOf(NotFoundException);
      await expect(organizations.update(user, id(key), { name: 'Forbidden' })).rejects.toBeInstanceOf(NotFoundException);
      await expect(organizations.addBiller(user, id(key), { name: 'Forbidden', code: id('forbidden') })).rejects.toBeInstanceOf(NotFoundException);
    }
    await expect(bills.create(viewer, billInput())).rejects.toBeInstanceOf(NotFoundException);
    expect(fetchMock).not.toHaveBeenCalled();
    expect(provider.queryBill).not.toHaveBeenCalled();
  });

  it('initiates an authorized payment with trusted bill/customer identifiers', async () => {
    fetchMock.mockResolvedValue(new Response(JSON.stringify({ paymentId: 'accepted' }), { status: 200 }));
    expect(await bills.initiatePayment(actor, id('bill-a'), { payer: { name: 'Payer', customerId: id('customer-b') } })).toEqual({ paymentId: 'accepted' });
    const body = JSON.parse(fetchMock.mock.calls[0][1].body);
    expect(body.organizationId).toBe(id('a'));
    expect(body.billerId).toBe(id('biller-a'));
    expect(body.payer.customerId).toBe(id('customer-a'));
  });

  it('does not expose or pay historical bills linked to a foreign customer', async () => {
    await prisma.bill.update({ where: { id: id('bill-a') }, data: { customerId: id('customer-b') } });
    await expect(bills.findOne(actor, id('bill-a'))).rejects.toBeInstanceOf(NotFoundException);
    await expect(bills.initiatePayment(actor, id('bill-a'), {})).rejects.toBeInstanceOf(NotFoundException);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('allows own-organization edits and biller provisioning', async () => {
    const controller = new OrganizationsController(organizations);
    expect((await controller.update({ user: actor }, id('a'), { name: 'Updated A' })).name).toBe('Updated A');
    const created = await controller.addBiller({ user: actor }, id('a'), { name: 'New', code: id('new-biller') });
    expect(created.organizationId).toBe(id('a'));
    expect(await controller.findBillers({ user: actor }, id('a'))).toHaveLength(2);
  });

  it('requires an explicit active internal admin creation grant and provisions owner membership', async () => {
    const dto = { type: 'BILLER' as const, name: 'New', code: id('new-org') };
    await expect(organizations.create(actor, dto)).rejects.toBeInstanceOf(ForbiddenException);
    const admin = { userId: id('admin') };
    await expect(organizations.create(admin, dto)).rejects.toBeInstanceOf(ForbiddenException);
    const permission = await prisma.permission.create({ data: { id: id('permission'), code: 'organization.create', name: 'Create organization' } });
    await prisma.permissionGrant.create({ data: { permissionId: permission.id, organizationType: 'INTERNAL', membershipRole: 'ADMIN' } });
    const created = await new OrganizationsController(organizations).create({ user: admin }, dto);
    expect((await organizations.findOne(admin, created.id)).id).toBe(created.id);
    expect(await prisma.organizationMembership.findUnique({ where: { organizationId_userId: { organizationId: created.id, userId: admin.userId } } })).toMatchObject({ role: 'OWNER' });
    await prisma.permission.update({ where: { id: permission.id }, data: { isActive: false } });
    await expect(organizations.create(admin, { ...dto, code: id('disabled-grant') })).rejects.toBeInstanceOf(ForbiddenException);
  });

  it('updates own biller configs and returns metadata without credentials to readers', async () => {
    const controller = new BillersController(billers, discovery);
    await controller.upsertSourceConfig({ user: actor }, id('biller-a'), { method: 'QUERY_API', config: { password: 'secret' }, setActive: true });
    await controller.upsertRailConfig({ user: actor }, id('biller-a'), { rail: 'MPESA', config: { apiKey: 'secret' } });
    const visible = await controller.findOne({ user: viewer }, id('biller-a'));
    expect(visible.sourceConfigs[0]).not.toHaveProperty('config');
    expect(visible.railConfigs[0]).not.toHaveProperty('config');
    const queued = await prisma.$queryRawUnsafe<Array<{ count: bigint }>>(`SELECT count(*) FROM "DomainEventOutbox" WHERE envelope->'payload'->>'billerId' = $1`, id('biller-a'));
    expect(Number(queued[0].count)).toBe(1);
  });

  it('does not discover another biller\'s bill by external ID', async () => {
    const controller = new BillersController(billers, discovery);
    expect(await controller.discover({ user: actor }, id('biller-a'), { externalBillId: id('bill-b') })).toEqual({ discovered: false, bill: null });
    expect((await controller.discover({ user: actor }, id('biller-a'), { externalBillId: id('bill-a') })).bill?.id).toBe(id('bill-a'));
  });

  it('prevents provider results from overwriting a foreign bill with the same external ID', async () => {
    await billers.upsertSourceConfig(actor, id('biller-a'), { method: 'QUERY_API', config: {}, setActive: true });
    provider.queryBill.mockResolvedValue({ found: true, bills: [{ externalBillId: id('bill-b'), amount: 1, currency: 'LSL' }] });
    await expect(discovery.discoverBill(actor, id('biller-a'), {})).rejects.toBeInstanceOf(ConflictException);
    expect((await prisma.bill.findUniqueOrThrow({ where: { id: id('bill-b') } })).amount).toBe(1000);
  });

  it('creates and refreshes authorized discovered bills', async () => {
    await billers.upsertSourceConfig(actor, id('biller-a'), { method: 'QUERY_API', config: {}, setActive: true });
    provider.queryBill.mockResolvedValue({ found: true, bills: [{ externalBillId: id('discovered'), amount: 100, currency: 'LSL' }] });
    expect((await discovery.discoverBill(actor, id('biller-a'), {})).bill?.organizationId).toBe(id('a'));
    provider.queryBill.mockResolvedValue({ found: true, bills: [{ externalBillId: id('discovered'), amount: 200, currency: 'LSL' }] });
    expect((await discovery.discoverBill(actor, id('biller-a'), {})).bill?.amount).toBe(200);
  });

  it('requires an authorized KYC subject before making a list request', async () => {
    const controller = new KycCasesController(kyc);
    await expect(controller.findAll({ user: actor })).rejects.toBeInstanceOf(BadRequestException);
    await expect(controller.findAll({ user: actor }, id('customer-b'))).rejects.toBeInstanceOf(NotFoundException);
    await expect(controller.findAll({ user: actor }, id('b'))).rejects.toBeInstanceOf(NotFoundException);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('allows KYC lists for own customers and organizations and rejects an unscoped upstream result', async () => {
    for (const externalRef of [id('customer-a'), id('a')]) {
      fetchMock.mockResolvedValueOnce(new Response(JSON.stringify({ items: [{ id: 'case-a', externalRef }], total: 1, page: 1, pageSize: 20 })));
      expect((await kyc.findAll(viewer, { externalRef })).total).toBe(1);
      expect(String(fetchMock.mock.calls.at(-1)?.[0])).toContain(`externalRef=${externalRef}`);
    }
    fetchMock.mockResolvedValueOnce(new Response(JSON.stringify({ items: [{ externalRef: id('customer-b') }], total: 1 })));
    await expect(kyc.findAll(actor, { externalRef: id('customer-a') })).rejects.toBeInstanceOf(BadGatewayException);
  });

  it('checks KYC detail ownership, rejects missing references and normalizes missing cases', async () => {
    const controller = new KycCasesController(kyc);
    fetchMock.mockResolvedValueOnce(new Response(JSON.stringify({ id: 'case', externalRef: id('customer-a') })));
    expect((await controller.findOne({ user: viewer }, 'case')).id).toBe('case');
    for (const externalRef of [id('customer-b'), id('b'), null]) {
      fetchMock.mockResolvedValueOnce(new Response(JSON.stringify({ id: 'case', externalRef })));
      await expect(controller.findOne({ user: actor }, 'case')).rejects.toBeInstanceOf(NotFoundException);
    }
    fetchMock.mockResolvedValueOnce(new Response('{}', { status: 404 }));
    await expect(controller.findOne({ user: actor }, 'missing')).rejects.toBeInstanceOf(NotFoundException);
  });

  it.each(['membership', 'organization', 'user'] as const)('revocation of %s removes access across resources', async (kind) => {
    if (kind === 'membership') await prisma.organizationMembership.updateMany({ where: { userId: actor.userId }, data: { isActive: false } });
    if (kind === 'organization') await prisma.organization.update({ where: { id: id('a') }, data: { isActive: false } });
    if (kind === 'user') await prisma.systemUser.update({ where: { id: actor.userId }, data: { isActive: false } });
    expect((await bills.findAll(actor, {})).total).toBe(0);
    expect((await billers.findAll(actor, {})).total).toBe(0);
    expect((await organizations.findAll(actor, {})).total).toBe(0);
    expect((await payments.findAll(actor, {})).total).toBe(0);
    await expect(bills.initiatePayment(actor, id('bill-a'), {})).rejects.toBeInstanceOf(NotFoundException);
    await expect(kyc.findAll(actor, { externalRef: id('customer-a') })).rejects.toBeInstanceOf(NotFoundException);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
