import { ConflictException, NotFoundException } from '@nestjs/common';
import { DocumentRequirementsService } from '../document-requirements/document-requirements.service';
import { PrismaService } from '../prisma/prisma.service';
import { createClient, describeDb, resetDb, testPrisma } from '../testing/test-db';
import { VerificationTiersService } from '../verification-tiers/verification-tiers.service';
import { WebhooksService } from '../webhooks/webhooks.service';
import { apiClientScope, clientUserScope, staffScope } from './case-scope';
import { KycCasesService } from './kyc-cases.service';

describeDb('KycCasesService (real Postgres)', () => {
  let prisma: PrismaService;
  let cases: KycCasesService;
  let requirements: DocumentRequirementsService;
  let tiers: VerificationTiersService;
  let acme: { id: string };
  let other: { id: string };

  beforeAll(async () => {
    prisma = testPrisma();
    await prisma.$connect();
    requirements = new DocumentRequirementsService(prisma);
    tiers = new VerificationTiersService(prisma);
    cases = new KycCasesService(prisma, new WebhooksService(prisma), requirements, tiers);
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  beforeEach(async () => {
    await resetDb(prisma);
    acme = await createClient(prisma, 'Acme');
    other = await createClient(prisma, 'Other');
    await prisma.webhookEndpoint.create({
      data: { clientId: acme.id, url: 'https://hooks.example.com/vetx', secret: 's', events: [] },
    });
    await requirements.upsert(acme.id, {
      entityType: 'INDIVIDUAL',
      documentType: 'ID_OR_PASSPORT',
      label: 'ID or passport',
      level: 'MANDATORY_BLOCKING',
    });
    await requirements.upsert(acme.id, {
      entityType: 'INDIVIDUAL',
      documentType: 'PROOF_OF_RESIDENTIAL_ADDRESS',
      label: 'Proof of address',
      level: 'MANDATORY_NON_BLOCKING',
    });
    await requirements.upsert(acme.id, {
      entityType: 'INDIVIDUAL',
      documentType: 'PROOF_OF_INCOME',
      label: 'Payslip',
      level: 'NOT_REQUIRED',
    });
  });

  const newIndividual = (clientId: string, extra: Record<string, unknown> = {}) =>
    cases.create(clientId, {
      subjectType: 'INDIVIDUAL',
      verificationType: 'IDENTITY',
      subject: { firstName: 'Test', lastName: 'Applicant' },
      externalRef: 'cust-1',
      ...extra,
    } as never);

  it('seeds the checklist from the client config, skipping NOT_REQUIRED, and queues a created webhook', async () => {
    const kycCase = await newIndividual(acme.id);
    expect(kycCase.status).toBe('PENDING');
    expect(kycCase.kybEntityType).toBe('INDIVIDUAL');
    expect(kycCase.documents.map((d) => [d.documentType, d.level]).sort()).toEqual([
      ['ID_OR_PASSPORT', 'MANDATORY_BLOCKING'],
      ['PROOF_OF_RESIDENTIAL_ADDRESS', 'MANDATORY_NON_BLOCKING'],
    ]);
    const deliveries = await prisma.webhookDelivery.findMany();
    expect(deliveries.map((d) => d.eventType)).toEqual(['kyc_case.created']);
  });

  it("never shows or changes another client's case", async () => {
    const kycCase = await newIndividual(acme.id);
    const otherScope = apiClientScope(other.id);
    await expect(cases.findOne(otherScope, kycCase.id)).rejects.toBeInstanceOf(NotFoundException);
    await expect(
      cases.submitDocument(otherScope, kycCase.id, 'ID_OR_PASSPORT', { fileRef: 'x' } as never),
    ).rejects.toBeInstanceOf(NotFoundException);
    await expect(cases.decide(otherScope, kycCase.id, { decision: 'REJECT' } as never)).rejects.toBeInstanceOf(
      NotFoundException,
    );
    expect((await cases.findAll(other.id, {})).total).toBe(0);
    // Staff scope is the deliberate exception.
    await expect(cases.findOne(staffScope('staff-1'), kycCase.id)).resolves.toMatchObject({ id: kycCase.id });
  });

  it('refuses approval until blocking documents are verified, then records outstanding non-blocking items', async () => {
    const kycCase = await newIndividual(acme.id);
    const scope = apiClientScope(acme.id);

    await expect(cases.decide(scope, kycCase.id, { decision: 'APPROVE' } as never)).rejects.toBeInstanceOf(
      ConflictException,
    );

    await cases.submitDocument(scope, kycCase.id, 'ID_OR_PASSPORT', { fileRef: 'file-1' } as never);
    await cases.reviewDocument(scope, kycCase.id, 'ID_OR_PASSPORT', { status: 'VERIFIED' } as never);
    const decided = await cases.decide(scope, kycCase.id, { decision: 'APPROVE', reason: 'ok' } as never);

    expect(decided.status).toBe('APPROVED');
    expect(decided.completedAt).not.toBeNull();
    expect(decided.decision.actorType).toBe('CLIENT_API');
    expect(JSON.stringify(decided.decision.outstanding)).toContain('PROOF_OF_RESIDENTIAL_ADDRESS');

    const events = (await prisma.webhookDelivery.findMany({ orderBy: { createdAt: 'asc' } })).map((d) => d.eventType);
    expect(events).toEqual([
      'kyc_case.created',
      'kyc_case.document_submitted',
      'kyc_case.document_reviewed',
      'kyc_case.decided',
    ]);
  });

  it('treats APPROVED/REJECTED as final', async () => {
    const kycCase = await newIndividual(acme.id);
    const scope = clientUserScope(acme.id, 'user-1');
    const rejected = await cases.decide(scope, kycCase.id, { decision: 'REJECT', reason: 'fraud' } as never);
    expect(rejected.decision.actorType).toBe('CLIENT_USER');
    await expect(cases.decide(scope, kycCase.id, { decision: 'APPROVE' } as never)).rejects.toBeInstanceOf(
      ConflictException,
    );
    await expect(
      cases.submitDocument(scope, kycCase.id, 'ID_OR_PASSPORT', { fileRef: 'late' } as never),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it('only one of two concurrent decisions wins', async () => {
    const kycCase = await newIndividual(acme.id);
    const scope = apiClientScope(acme.id);
    const results = await Promise.allSettled([
      cases.decide(scope, kycCase.id, { decision: 'REJECT', reason: 'a' } as never),
      cases.decide(scope, kycCase.id, { decision: 'REJECT', reason: 'b' } as never),
    ]);
    expect(results.filter((r) => r.status === 'fulfilled')).toHaveLength(1);
    expect(await prisma.kycCaseDecision.count({ where: { kycCaseId: kycCase.id } })).toBe(1);
  });

  it('applies tier overrides and keeps submitted documents when the tier changes', async () => {
    const basic = await tiers.upsert(acme.id, { code: 'BASIC', name: 'Basic', rank: 1 } as never);
    const full = await tiers.upsert(acme.id, { code: 'FULL', name: 'Full', rank: 2 } as never);
    const [addr] = await requirements.list(acme.id, 'INDIVIDUAL').then((r) =>
      r.filter((x) => x.documentType === 'PROOF_OF_RESIDENTIAL_ADDRESS'),
    );
    const [income] = await requirements.list(acme.id, 'INDIVIDUAL').then((r) =>
      r.filter((x) => x.documentType === 'PROOF_OF_INCOME'),
    );
    await requirements.setTierLevel(acme.id, addr.id, basic.id, { level: 'NOT_REQUIRED' } as never);
    await requirements.setTierLevel(acme.id, income.id, full.id, { level: 'MANDATORY_BLOCKING' } as never);

    const kycCase = await newIndividual(acme.id, { tierCode: 'BASIC' });
    expect(kycCase.documents.map((d) => d.documentType)).toEqual(['ID_OR_PASSPORT']);

    const scope = apiClientScope(acme.id);
    await cases.submitDocument(scope, kycCase.id, 'ID_OR_PASSPORT', { fileRef: 'id-1' } as never);
    const upgraded = await cases.changeTier(scope, kycCase.id, 'FULL');

    expect(upgraded.tier?.code).toBe('FULL');
    const byType = Object.fromEntries(upgraded.documents.map((d) => [d.documentType, d]));
    expect(byType['ID_OR_PASSPORT'].status).toBe('SUBMITTED');
    expect(byType['ID_OR_PASSPORT'].fileRef).toBe('id-1');
    expect(byType['PROOF_OF_INCOME'].level).toBe('MANDATORY_BLOCKING');
    expect(byType['PROOF_OF_RESIDENTIAL_ADDRESS'].level).toBe('MANDATORY_NON_BLOCKING');
  });

  it('rejects a tier code belonging to another client', async () => {
    await tiers.upsert(other.id, { code: 'GOLD', name: 'Gold', rank: 1 } as never);
    await expect(newIndividual(acme.id, { tierCode: 'GOLD' })).rejects.toBeInstanceOf(NotFoundException);
  });
  describe('Idempotency-Key', () => {
    const body = () =>
      ({
        subjectType: 'INDIVIDUAL',
        verificationType: 'IDENTITY',
        subject: { lastName: 'Applicant', firstName: 'Test' },
        externalRef: 'cust-9',
      }) as never;

    it('replays the original case for the same key and body (key order ignored)', async () => {
      const first = await cases.createIdempotent(acme.id, body(), 'key-1');
      const reordered = {
        externalRef: 'cust-9',
        subject: { firstName: 'Test', lastName: 'Applicant' },
        verificationType: 'IDENTITY',
        subjectType: 'INDIVIDUAL',
      } as never;
      const second = await cases.createIdempotent(acme.id, reordered, 'key-1');
      expect(first.replayed).toBe(false);
      expect(second.replayed).toBe(true);
      expect(second.kycCase.id).toBe(first.kycCase.id);
      expect(await prisma.kycCase.count()).toBe(1);
      expect(await prisma.webhookDelivery.count({ where: { eventType: 'kyc_case.created' } })).toBe(1);
    });

    it('409s when the key is reused with a different body', async () => {
      await cases.createIdempotent(acme.id, body(), 'key-2');
      await expect(
        cases.createIdempotent(acme.id, { ...(body() as object), externalRef: 'other' } as never, 'key-2'),
      ).rejects.toBeInstanceOf(ConflictException);
    });

    it('scopes keys per client', async () => {
      const a = await cases.createIdempotent(acme.id, body(), 'shared');
      const b = await cases.createIdempotent(other.id, body(), 'shared');
      expect(b.replayed).toBe(false);
      expect(b.kycCase.id).not.toBe(a.kycCase.id);
    });

    it('creates exactly one case under concurrent first requests', async () => {
      const results = await Promise.all(
        Array.from({ length: 5 }, () => cases.createIdempotent(acme.id, body(), 'race')),
      );
      expect(new Set(results.map((r) => r.kycCase.id)).size).toBe(1);
      expect(results.filter((r) => !r.replayed)).toHaveLength(1);
      expect(await prisma.kycCase.count()).toBe(1);
    });
  });
});
