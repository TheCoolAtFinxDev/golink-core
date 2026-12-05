import { randomUUID } from 'node:crypto';
import { ConflictException, ForbiddenException, NotFoundException, ValidationPipe } from '@nestjs/common';
import type { INestApplication } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportModule } from '@nestjs/passport';
import { Test } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { PrismaClient } from '../../generated/prisma';
import { PrismaService } from '../prisma/prisma.service';
import { JwtStrategy } from '../auth/jwt.strategy';
import { AuthService } from '../auth/auth.service';
import { AuthController } from '../auth/auth.controller';
import { OrganizationsService } from './organizations.service';
import { OrganizationsController } from './organizations.controller';
import { EntitlementsService } from '../entitlements/entitlements.service';
import { EntitlementsController } from '../entitlements/entitlements.controller';

// Opt in with an isolated, migrated local database. Never use DATABASE_URL:
// the suite must only ever run against the disposable golink_identity_authz_test.
const databaseUrl = process.env['IDENTITY_AUTHZ_TEST_DATABASE_URL'];
if (databaseUrl) {
  const url = new URL(databaseUrl);
  if (!['127.0.0.1', 'localhost'].includes(url.hostname) || url.pathname !== '/golink_identity_authz_test') {
    throw new Error('Authorization tests require a local golink_identity_authz_test database');
  }
}

(databaseUrl ? describe : describe.skip)('Identity memberships and entitlements isolation (PostgreSQL)', () => {
  const prefix = `authz-${randomUUID()}`;
  const id = (value: string) => `${prefix}-${value}`;
  const secret = 'identity-authz-test-secret';
  let prisma: PrismaClient;
  let app: INestApplication;
  let baseUrl: string;
  const request = globalThis.fetch.bind(globalThis);
  const jwt = new JwtService({ secret });
  let organizations: OrganizationsService;
  let entitlements: EntitlementsService;

  // Owners/admins/viewers of organization A, and an outsider for organization B.
  const owner = { userId: '' };
  const admin = { userId: '' };
  const viewer = { userId: '' };
  const outsider = { userId: '' };

  async function createUser(key: string) {
    return prisma.user.create({
      data: {
        externalIssuer: 'local',
        externalSubject: id(key),
        email: `${id(key)}@test.invalid`,
        displayName: key,
      },
    });
  }

  async function cleanup() {
    const starts = { startsWith: prefix };
    await prisma.entitlement.deleteMany({ where: { organization: { code: starts } } });
    await prisma.membership.deleteMany({ where: { organization: { code: starts } } });
    await prisma.organization.deleteMany({ where: { code: starts } });
    await prisma.user.deleteMany({ where: { externalSubject: starts } });
  }

  let orgA: { id: string };
  let orgB: { id: string };
  let ownerMembershipA: { id: string };
  let viewerMembershipA: { id: string };

  beforeAll(async () => {
    prisma = new PrismaClient({ datasources: { db: { url: databaseUrl } } });
    await cleanup();
    const [uOwner, uAdmin, uViewer, uOutsider] = await Promise.all([
      createUser('owner'), createUser('admin'), createUser('viewer'), createUser('outsider'),
    ]);
    owner.userId = uOwner.id;
    admin.userId = uAdmin.id;
    viewer.userId = uViewer.id;
    outsider.userId = uOutsider.id;

    organizations = new OrganizationsService(prisma as never);
    entitlements = new EntitlementsService(prisma as never);

    orgA = await organizations.create(owner, { name: 'Org A', code: id('org-a') });
    orgB = await organizations.create(outsider, { name: 'Org B', code: id('org-b') });
    ownerMembershipA = await prisma.membership.findFirstOrThrow({
      where: { organizationId: orgA.id, userId: owner.userId },
    });
    await organizations.addMembership(owner, orgA.id, { email: `${id('admin')}@test.invalid`, role: 'ADMIN' });
    viewerMembershipA = await organizations.addMembership(owner, orgA.id, {
      email: `${id('viewer')}@test.invalid`,
      role: 'VIEWER',
    });

    const moduleRef = await Test.createTestingModule({
      imports: [PassportModule],
      controllers: [AuthController, OrganizationsController, EntitlementsController],
      providers: [
        { provide: PrismaService, useValue: prisma },
        { provide: ConfigService, useValue: new ConfigService({ JWT_SECRET: secret }) },
        JwtStrategy,
        AuthService,
        OrganizationsService,
        EntitlementsService,
      ],
    }).compile();
    app = moduleRef.createNestApplication();
    app.setGlobalPrefix('api');
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
    await app.init();
    await app.listen(0);
    const address = app.getHttpServer().address();
    baseUrl = `http://127.0.0.1:${address.port}/api`;
  });

  afterAll(async () => {
    await cleanup();
    await app?.close();
    await prisma?.$disconnect();
  });

  function tokenFor(key: string, sub?: string) {
    return jwt.sign({ sub: sub ?? id(key), iss: 'local', email: `${id(key)}@test.invalid` });
  }

  function api(path: string, init: RequestInit & { key?: string } = {}) {
    const { key, ...rest } = init;
    return request(`${baseUrl}${path}`, {
      ...rest,
      headers: {
        'content-type': 'application/json',
        ...(key ? { authorization: `Bearer ${tokenFor(key)}` } : {}),
        ...(rest.headers ?? {}),
      },
    });
  }

  describe('organization isolation', () => {
    it('creates the organization with the caller as OWNER', async () => {
      const org = await organizations.findOne(owner, orgA.id);
      expect(org.memberships).toHaveLength(3);
      expect(org.memberships.find((m) => m.user.id === owner.userId)?.role).toBe('OWNER');
    });

    it('lists only organizations the caller is an active member of', async () => {
      const forOwner = await organizations.findAll(owner, {});
      expect(forOwner.items.map((o) => o.id)).toEqual([orgA.id]);
      const forOutsider = await organizations.findAll(outsider, {});
      expect(forOutsider.items.map((o) => o.id)).toEqual([orgB.id]);
    });

    it('never lets a caller-supplied organization ID confer access', async () => {
      await expect(organizations.findOne(viewer, orgB.id)).rejects.toBeInstanceOf(NotFoundException);
      await expect(organizations.findOne(outsider, orgA.id)).rejects.toBeInstanceOf(NotFoundException);
      await expect(
        organizations.update(outsider, orgA.id, { name: 'hijacked' }),
      ).rejects.toBeInstanceOf(NotFoundException);
    });

    it('lets read-only roles read but not write', async () => {
      await expect(organizations.findOne(viewer, orgA.id)).resolves.toMatchObject({ id: orgA.id });
      await expect(
        organizations.update(viewer, orgA.id, { name: 'nope' }),
      ).rejects.toBeInstanceOf(NotFoundException);
    });
  });

  describe('membership administration', () => {
    it('rejects membership changes from non-admin members', async () => {
      await expect(
        organizations.addMembership(viewer, orgA.id, { email: `${id('outsider')}@test.invalid`, role: 'VIEWER' }),
      ).rejects.toBeInstanceOf(ForbiddenException);
      await expect(
        organizations.updateMembership(viewer, orgA.id, viewerMembershipA.id, { role: 'ADMIN' }),
      ).rejects.toBeInstanceOf(ForbiddenException);
    });

    it('rejects adding emails with no provisioned identity user', async () => {
      await expect(
        organizations.addMembership(owner, orgA.id, { email: `${id('ghost')}@test.invalid`, role: 'VIEWER' }),
      ).rejects.toBeInstanceOf(NotFoundException);
    });

    it('rejects duplicate active memberships and reactivates inactive ones', async () => {
      await expect(
        organizations.addMembership(owner, orgA.id, { email: `${id('viewer')}@test.invalid`, role: 'VIEWER' }),
      ).rejects.toBeInstanceOf(ConflictException);
      const deactivated = await organizations.updateMembership(owner, orgA.id, viewerMembershipA.id, { isActive: false });
      expect(deactivated.isActive).toBe(false);
      // A deactivated member loses read access immediately.
      await expect(organizations.findOne(viewer, orgA.id)).rejects.toBeInstanceOf(NotFoundException);
      const reactivated = await organizations.addMembership(owner, orgA.id, {
        email: `${id('viewer')}@test.invalid`,
        role: 'OPERATOR',
      });
      expect(reactivated.id).toBe(viewerMembershipA.id);
      expect(reactivated.isActive).toBe(true);
      expect(reactivated.role).toBe('OPERATOR');
    });

    it('keeps at least one active OWNER per organization', async () => {
      await expect(
        organizations.updateMembership(admin, orgA.id, ownerMembershipA.id, { role: 'ADMIN' }),
      ).rejects.toBeInstanceOf(ConflictException);
      await expect(
        organizations.removeMembership(admin, orgA.id, ownerMembershipA.id),
      ).rejects.toBeInstanceOf(ConflictException);
    });

    it('scopes membership lookups to the organization', async () => {
      const foreign = await prisma.membership.findFirstOrThrow({ where: { organizationId: orgB.id } });
      await expect(
        organizations.updateMembership(owner, orgA.id, foreign.id, { role: 'VIEWER' }),
      ).rejects.toBeInstanceOf(NotFoundException);
    });
  });

  describe('entitlements', () => {
    it('rejects grants and revocations from non-admin members', async () => {
      await expect(
        entitlements.grant(viewer, orgA.id, { service: 'COLLECT', code: 'organization.create' }),
      ).rejects.toBeInstanceOf(ForbiddenException);
    });

    it('grants, lists, re-activates and revokes entitlements', async () => {
      const granted = await entitlements.grant(admin, orgA.id, { service: 'COLLECT', code: 'organization.create' });
      expect(granted.isActive).toBe(true);
      expect(granted.grantedByUserId).toBe(admin.userId);

      const membershipScoped = await entitlements.grant(admin, orgA.id, {
        service: 'VETX', code: 'cases.review', membershipId: viewerMembershipA.id,
      });
      expect(membershipScoped.membershipId).toBe(viewerMembershipA.id);

      const listed = await entitlements.list(viewer, orgA.id, {});
      expect(listed).toHaveLength(2);

      const revoked = await entitlements.revoke(admin, orgA.id, granted.id);
      expect(revoked.isActive).toBe(false);

      // Granting the same scope again re-activates the same row.
      const regranted = await entitlements.grant(owner, orgA.id, { service: 'COLLECT', code: 'organization.create' });
      expect(regranted.id).toBe(granted.id);
      expect(regranted.isActive).toBe(true);
    });

    it('rejects membership-scoped grants pointing at another organization', async () => {
      const foreign = await prisma.membership.findFirstOrThrow({ where: { organizationId: orgB.id } });
      await expect(
        entitlements.grant(admin, orgA.id, { service: 'COLLECT', code: 'bills.manage', membershipId: foreign.id }),
      ).rejects.toBeInstanceOf(NotFoundException);
    });

    it('hides entitlements of foreign organizations', async () => {
      await expect(entitlements.list(outsider, orgA.id, {})).resolves.toEqual([]);
      const foreign = await entitlements.list(outsider, orgB.id, {});
      expect(foreign).toEqual([]);
      await expect(
        entitlements.grant(outsider, orgA.id, { service: 'COLLECT', code: 'organization.create' }),
      ).rejects.toBeInstanceOf(ForbiddenException);
    });
  });

  describe('HTTP boundary (JWT bearer)', () => {
    it('rejects requests without a token', async () => {
      const res = await api('/organizations');
      expect(res.status).toBe(401);
    });

    it('lists only the token identity’s organizations over HTTP', async () => {
      const res = await api('/organizations', { key: 'owner' });
      expect(res.status).toBe(200);
      const body = (await res.json()) as { items: { id: string }[] };
      expect(body.items.map((o) => o.id)).toEqual([orgA.id]);
    });

    it('returns 404 over HTTP for a foreign organization ID', async () => {
      const res = await api(`/organizations/${orgB.id}`, { key: 'viewer' });
      expect(res.status).toBe(404);
    });

    it('returns 403 over HTTP when a viewer grants an entitlement', async () => {
      const res = await api(`/organizations/${orgA.id}/entitlements`, {
        key: 'viewer',
        method: 'POST',
        body: JSON.stringify({ service: 'COLLECT', code: 'organization.create' }),
      });
      expect(res.status).toBe(403);
    });

    it('validates DTOs over HTTP', async () => {
      const res = await api(`/organizations/${orgA.id}/entitlements`, {
        key: 'owner',
        method: 'POST',
        body: JSON.stringify({ service: 'NOT_A_SERVICE', code: 'organization.create' }),
      });
      expect(res.status).toBe(400);
    });

    it('serves the current session with memberships and entitlements', async () => {
      const res = await api('/auth/me', { key: 'owner' });
      expect(res.status).toBe(200);
      const body = (await res.json()) as { email: string; memberships: { role: string }[] };
      expect(body.email).toBe(`${id('owner')}@test.invalid`);
      expect(body.memberships).toHaveLength(1);
      expect(body.memberships[0].role).toBe('OWNER');
    });
  });
});
