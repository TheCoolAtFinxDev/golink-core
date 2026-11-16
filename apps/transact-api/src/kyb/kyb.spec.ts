import { ForbiddenException, UnauthorizedException } from '@nestjs/common';
import { createHmac } from 'node:crypto';
import { assertMerchantCanTransact, eligibleMerchantWhere } from '../merchants/merchant-eligibility';
import { kybStatusFromCase } from './kyb-status';
import { KybService } from './kyb.service';
import { VetxWebhookController } from './vetx-webhook.controller';

describe('assertMerchantCanTransact', () => {
  afterEach(() => delete process.env['KYB_ENFORCEMENT']);

  it('allows an active, KYB-approved merchant', () => {
    expect(() => assertMerchantCanTransact({ id: 'm', status: 'ACTIVE', kybStatus: 'APPROVED' })).not.toThrow();
  });

  it.each(['NOT_STARTED', 'PENDING', 'IN_REVIEW', 'REJECTED'] as const)('blocks KYB status %s', (kybStatus) => {
    expect(() => assertMerchantCanTransact({ id: 'm', status: 'ACTIVE', kybStatus })).toThrow(ForbiddenException);
  });

  it('blocks a suspended merchant even when approved', () => {
    expect(() => assertMerchantCanTransact({ id: 'm', status: 'SUSPENDED', kybStatus: 'APPROVED' })).toThrow(
      /suspended/,
    );
  });

  it('enforces KYB in sandbox too', () => {
    process.env['NODE_ENV'] = 'sandbox';
    expect(() => assertMerchantCanTransact({ id: 'm', status: 'ACTIVE', kybStatus: 'NOT_STARTED' })).toThrow();
    process.env['NODE_ENV'] = 'test';
  });

  it('skips the KYB check (but not suspension) when KYB_ENFORCEMENT=off', () => {
    process.env['KYB_ENFORCEMENT'] = 'off';
    expect(() => assertMerchantCanTransact({ id: 'm', status: 'ACTIVE', kybStatus: 'NOT_STARTED' })).not.toThrow();
    expect(() => assertMerchantCanTransact({ id: 'm', status: 'SUSPENDED', kybStatus: 'APPROVED' })).toThrow();
    expect(eligibleMerchantWhere()).toEqual({ status: 'ACTIVE' });
  });

  it('requires approval in the eligibility filter by default', () => {
    expect(eligibleMerchantWhere()).toEqual({ status: 'ACTIVE', kybStatus: 'APPROVED' });
  });
});

describe('kybStatusFromCase', () => {
  it.each([
    ['DRAFT', 'PENDING'],
    ['PENDING', 'PENDING'],
    ['IN_REVIEW', 'IN_REVIEW'],
    ['APPROVED', 'APPROVED'],
    ['REJECTED', 'REJECTED'],
    ['EXPIRED', 'REJECTED'],
  ] as const)('%s → %s', (caseStatus, kybStatus) => {
    expect(kybStatusFromCase(caseStatus)).toBe(kybStatus);
  });
});

describe('KybService.applyCaseState', () => {
  const prisma = { merchant: { updateMany: jest.fn() } };
  const service = new KybService(prisma as never, { get: jest.fn() } as never);
  beforeEach(() => prisma.merchant.updateMany.mockReset().mockResolvedValue({ count: 1 }));

  it('never moves a merchant out of a final KYB state', async () => {
    await service.applyCaseState('case_1', 'IN_REVIEW');
    expect(prisma.merchant.updateMany.mock.calls[0][0].where).toEqual({
      vetxCaseId: 'case_1',
      kybStatus: { notIn: ['APPROVED', 'REJECTED'] },
    });
  });

  it('records the decision time and reason on a final decision', async () => {
    await service.applyCaseState('case_1', 'REJECTED', 'forged docs', '2026-11-16T10:00:00.000Z');
    expect(prisma.merchant.updateMany.mock.calls[0][0].data).toEqual({
      kybStatus: 'REJECTED',
      kybReason: 'forged docs',
      kybDecidedAt: new Date('2026-11-16T10:00:00.000Z'),
    });
  });

  it('reports when no merchant is awaiting the case', async () => {
    prisma.merchant.updateMany.mockResolvedValue({ count: 0 });
    await expect(service.applyCaseState('stale', 'APPROVED')).resolves.toBe(false);
  });
});

describe('VetxWebhookController', () => {
  const secret = 'whsec_test';
  const kyb = { applyCaseState: jest.fn().mockResolvedValue(true) };
  const controller = new VetxWebhookController(kyb as never, { get: () => secret } as never);
  const sign = (body: string, t = Math.floor(Date.now() / 1000)) =>
    `t=${t},v1=${createHmac('sha256', secret).update(`${t}.${body}`).digest('hex')}`;
  const decided = JSON.stringify({
    id: 'evt_1',
    type: 'kyc_case.decided',
    createdAt: '2026-11-16T10:00:00.000Z',
    data: {
      caseId: 'case_1',
      externalRef: 'm1',
      status: 'APPROVED',
      reason: null,
      decidedAt: '2026-11-16T10:00:00.000Z',
    },
  });

  beforeEach(() => kyb.applyCaseState.mockClear());

  it('applies a correctly signed decision', async () => {
    await controller.receive({ rawBody: Buffer.from(decided) } as never, sign(decided));
    expect(kyb.applyCaseState).toHaveBeenCalledWith('case_1', 'APPROVED', null, '2026-11-16T10:00:00.000Z');
  });

  it('rejects a bad signature', async () => {
    await expect(controller.receive({ rawBody: Buffer.from(decided) } as never, 't=1,v1=00')).rejects.toThrow(
      UnauthorizedException,
    );
    expect(kyb.applyCaseState).not.toHaveBeenCalled();
  });

  it('rejects a replayed (stale) signature', async () => {
    const stale = sign(decided, Math.floor(Date.now() / 1000) - 3600);
    await expect(controller.receive({ rawBody: Buffer.from(decided) } as never, stale)).rejects.toThrow(
      UnauthorizedException,
    );
  });

  it('acknowledges other event types without acting', async () => {
    const created = JSON.stringify({ id: 'evt_2', type: 'kyc_case.created', createdAt: '', data: {} });
    await expect(controller.receive({ rawBody: Buffer.from(created) } as never, sign(created))).resolves.toEqual({
      received: true,
    });
    expect(kyb.applyCaseState).not.toHaveBeenCalled();
  });
});
