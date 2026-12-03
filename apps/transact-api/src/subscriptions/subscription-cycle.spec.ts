import { Prisma } from '../../generated/prisma';
import { UNRESOLVED_CYCLE_GRACE_MS, advanceDate, scheduleAfterCycle } from './cycle-outcome';
import { SubscriptionsService } from './subscriptions.service';

const cycleAt = new Date('2026-11-01T08:00:00.000Z');
const sub = { nextRunAt: cycleAt, interval: 'MONTHLY' as const, attempt: 0, maxAttempts: 3 };
const now = new Date('2026-11-01T08:30:00.000Z');

describe('scheduleAfterCycle', () => {
  it('advances and resets attempts on success', () => {
    expect(scheduleAfterCycle(sub, 'SUCCEEDED', cycleAt, now)).toEqual({
      nextRunAt: advanceDate(cycleAt, 'MONTHLY'),
      attempt: 0,
    });
  });

  it('advances without resetting attempts while processing', () => {
    expect(scheduleAfterCycle(sub, 'PROCESSING', cycleAt, now)).toEqual({ nextRunAt: advanceDate(cycleAt, 'MONTHLY') });
  });

  it('retries next day on failure, then exhausts', () => {
    expect(scheduleAfterCycle(sub, 'FAILED', cycleAt, now)).toEqual({
      attempt: 1,
      status: 'ACTIVE',
      nextRunAt: new Date(now.getTime() + 24 * 3600 * 1000),
    });
    expect(scheduleAfterCycle({ ...sub, attempt: 2 }, 'FAILED', cycleAt, now)).toEqual({
      attempt: 3,
      status: 'EXHAUSTED',
      nextRunAt: cycleAt,
    });
  });

  it('leaves a recent PENDING cycle alone (another run may be mid-call)', () => {
    expect(scheduleAfterCycle(sub, 'PENDING', new Date(now.getTime() - 60_000), now)).toBeNull();
  });

  it('moves past a PENDING cycle once it is clearly abandoned', () => {
    const old = new Date(now.getTime() - UNRESOLVED_CYCLE_GRACE_MS);
    expect(scheduleAfterCycle(sub, 'PENDING', old, now)).toEqual({ nextRunAt: advanceDate(cycleAt, 'MONTHLY') });
  });
});

describe('SubscriptionsService cycle execution', () => {
  const subscription = {
    id: 'sub1',
    merchantId: 'm1',
    rail: 'CARD',
    amount: 10,
    currency: 'LSL',
    interval: 'MONTHLY',
    nextRunAt: cycleAt,
    attempt: 0,
    maxAttempts: 3,
    payer: {},
    metadata: null,
    storedPaymentMethod: { id: 'spm1', kind: 'CARD' },
  };

  function setup() {
    const tx = { paymentInstruction: { create: jest.fn() }, paymentExecution: { create: jest.fn() } };
    const prisma = {
      subscription: {
        findMany: jest.fn().mockResolvedValue([subscription]),
        updateMany: jest.fn().mockResolvedValue({ count: 1 }),
      },
      paymentInstruction: { findUnique: jest.fn().mockResolvedValue(null), update: jest.fn() },
      paymentExecution: { update: jest.fn() },
      merchantPspConfig: { findUnique: jest.fn().mockResolvedValue({ id: 'cfg1', isActive: true, config: {} }) },
      apiClient: { findFirst: jest.fn().mockResolvedValue({ id: 'c1' }) },
      $transaction: jest.fn((fn: (t: typeof tx) => unknown) => fn(tx)),
    };
    const provider = { execute: jest.fn() };
    const service = new SubscriptionsService(
      prisma as never,
      { get: () => provider } as never,
      { recordPaymentOutcome: jest.fn() } as never,
      { dispatch: jest.fn() } as never,
    );
    return { prisma, tx, provider, service };
  }

  it('reconciles an already-fired cycle instead of skipping it forever', async () => {
    const { prisma, provider, service } = setup();
    prisma.paymentInstruction.findUnique.mockResolvedValue({ id: 'p1', status: 'SUCCEEDED', createdAt: cycleAt });
    await service.runDue();
    expect(provider.execute).not.toHaveBeenCalled();
    expect(prisma.subscription.updateMany).toHaveBeenCalledWith({
      where: { id: 'sub1', nextRunAt: cycleAt },
      data: { nextRunAt: advanceDate(cycleAt, 'MONTHLY'), attempt: 0 },
    });
  });

  it('treats losing the idempotency race as already fired — no charge', async () => {
    const { prisma, tx, provider, service } = setup();
    tx.paymentInstruction.create.mockRejectedValue(
      new Prisma.PrismaClientKnownRequestError('dup', { code: 'P2002', clientVersion: 'x' }),
    );
    prisma.paymentInstruction.findUnique
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce({ id: 'p1', status: 'PENDING', createdAt: new Date() });
    await service.runDue();
    expect(provider.execute).not.toHaveBeenCalled();
    expect(prisma.subscription.updateMany).not.toHaveBeenCalled();
  });

  it('records a thrown provider call as uncertain, not failed, and never retries it', async () => {
    const { prisma, tx, provider, service } = setup();
    tx.paymentInstruction.create.mockResolvedValue({ id: 'p1', createdAt: new Date(), metadata: {} });
    tx.paymentExecution.create.mockResolvedValue({ id: 'e1' });
    provider.execute.mockRejectedValue(new Error('socket hang up'));
    await service.runDue();
    expect(provider.execute).toHaveBeenCalledTimes(1);
    expect(prisma.paymentInstruction.update.mock.calls[0][0].data.status).toBe('PROCESSING');
    expect(prisma.subscription.updateMany.mock.calls[0][0].data).toEqual({
      nextRunAt: advanceDate(cycleAt, 'MONTHLY'),
    });
  });

  it('never stores the provider credentials in the execution record', async () => {
    const { prisma, tx, provider, service } = setup();
    prisma.merchantPspConfig.findUnique.mockResolvedValue({ id: 'cfg1', isActive: true, config: { apiKey: 'live-key', clientSecret: 'live-secret' } });
    tx.paymentInstruction.create.mockResolvedValue({ id: 'p1', createdAt: new Date(), metadata: {} });
    tx.paymentExecution.create.mockResolvedValue({ id: 'e1' });
    provider.execute.mockResolvedValue({ status: 'PENDING', pspReference: 'ref-1', failureReason: null, rawResponse: {} });

    await service.runDue();

    expect(provider.execute.mock.calls[0][0].pspConfig).toEqual({ apiKey: 'live-key', clientSecret: 'live-secret' });
    const stored = prisma.paymentExecution.update.mock.calls[0][0].data.requestPayload;
    expect(stored).not.toHaveProperty('pspConfig');
    expect(JSON.stringify(stored)).not.toMatch(/live-key|live-secret/);
    expect(stored).toMatchObject({ paymentId: 'p1' });
  });

  it("keeps going when one subscription's cycle throws", async () => {
    const { prisma, service } = setup();
    prisma.subscription.findMany.mockResolvedValue([
      { ...subscription, id: 'bad' },
      { ...subscription, id: 'good' },
    ]);
    prisma.paymentInstruction.findUnique
      .mockRejectedValueOnce(new Error('db blip'))
      .mockResolvedValueOnce({ id: 'p2', status: 'SUCCEEDED', createdAt: cycleAt });
    await service.runDue();
    expect(prisma.subscription.updateMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: { id: 'good', nextRunAt: cycleAt } }),
    );
  });
});
