import { NotFoundException } from '@nestjs/common';
import { MerchantPortalService } from './merchant-portal.service';

function setup() {
  const prisma = {
    paymentInstruction: {
      findMany: jest.fn().mockResolvedValue([]),
      findFirst: jest.fn(),
      count: jest.fn().mockResolvedValue(0),
      groupBy: jest.fn(),
    },
  };
  return { prisma, service: new MerchantPortalService(prisma as never) };
}

describe('MerchantPortalService', () => {
  it('always scopes listing to the session merchant', async () => {
    const { prisma, service } = setup();
    await service.listPayments('m1', { status: 'FAILED', q: 'INV-1' });
    const { where, select } = prisma.paymentInstruction.findMany.mock.calls[0][0];
    expect(where).toMatchObject({ merchantId: 'm1', status: 'FAILED' });
    expect(where.OR).toEqual([{ sourceReference: { contains: 'INV-1', mode: 'insensitive' } }]);
    expect(select).not.toHaveProperty('executions');
  });

  it('matches a pasted payment id exactly as well as by reference', async () => {
    const { prisma, service } = setup();
    const id = '0b6f1c8e-7d2a-4c3b-9e1f-2a3b4c5d6e7f';
    await service.listPayments('m1', { q: id });
    expect(prisma.paymentInstruction.findMany.mock.calls[0][0].where.OR[0]).toEqual({ id });
  });

  it('caps page size at 100', async () => {
    const { prisma, service } = setup();
    await service.listPayments('m1', { pageSize: '5000' });
    expect(prisma.paymentInstruction.findMany.mock.calls[0][0].take).toBe(100);
  });

  it("returns a payment's attempts without provider payloads", async () => {
    const { prisma, service } = setup();
    prisma.paymentInstruction.findFirst.mockResolvedValue({
      id: 'p1',
      amount: 12.5,
      executions: [{ attempt: 1 }],
      splits: [],
    });
    const res = await service.getPayment('m1', 'p1');
    const { where, select } = prisma.paymentInstruction.findFirst.mock.calls[0][0];
    expect(where).toEqual({ id: 'p1', merchantId: 'm1' });
    expect(Object.keys(select.executions.select)).not.toContain('requestPayload');
    expect(Object.keys(select.executions.select)).not.toContain('responsePayload');
    expect(res).toMatchObject({ amountMinor: 1250, attempts: [{ attempt: 1 }] });
  });

  it("404s another merchant's payment", async () => {
    const { prisma, service } = setup();
    prisma.paymentInstruction.findFirst.mockResolvedValue(null);
    await expect(service.getPayment('m2', 'p1')).rejects.toThrow(NotFoundException);
  });

  it('summarises counts, success rate over decided payments, and succeeded volume', async () => {
    const { prisma, service } = setup();
    prisma.paymentInstruction.groupBy
      .mockResolvedValueOnce([
        { status: 'SUCCEEDED', currency: 'LSL', _count: { _all: 3 }, _sum: { amount: 30 } },
        { status: 'FAILED', currency: 'LSL', _count: { _all: 1 }, _sum: { amount: 99 } },
        { status: 'PENDING', currency: 'LSL', _count: { _all: 2 }, _sum: { amount: 5 } },
      ])
      .mockResolvedValueOnce([
        { rail: 'CARD', status: 'SUCCEEDED', currency: 'LSL', _count: { _all: 3 }, _sum: { amount: 30 } },
        { rail: 'MPESA', status: 'FAILED', currency: 'LSL', _count: { _all: 1 }, _sum: { amount: 99 } },
      ]);
    const s = await service.summary('m1');
    expect(s).toMatchObject({
      total: 6,
      succeeded: 3,
      failed: 1,
      inProgress: 2,
      successRate: 0.75,
      volumeMinor: { LSL: 3000 },
    });
    expect(s.byRail[0]).toEqual({ rail: 'CARD', count: 3, succeeded: 3, failed: 0, volumeMinor: { LSL: 3000 } });
    expect(prisma.paymentInstruction.groupBy.mock.calls[0][0].where.merchantId).toBe('m1');
  });

  it('reports no success rate when nothing has reached an outcome', async () => {
    const { prisma, service } = setup();
    prisma.paymentInstruction.groupBy.mockResolvedValue([]);
    expect((await service.summary('m1')).successRate).toBeNull();
  });
});
