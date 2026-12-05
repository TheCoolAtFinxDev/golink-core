import { NotFoundException } from '@nestjs/common';
import { BillDiscoveryService } from './bill-discovery.service';
import type { BillProvider } from './bill-provider.interface';

function makePrismaMock() {
  return {
    biller: { findUnique: jest.fn() },
    bill: { findUnique: jest.fn(), upsert: jest.fn() },
    billSourceConfig: { findUnique: jest.fn() },
  };
}

describe('BillDiscoveryService', () => {
  let prisma: ReturnType<typeof makePrismaMock>;
  let queryApiProvider: jest.Mocked<BillProvider>;
  let registry: { get: jest.Mock };
  let service: BillDiscoveryService;

  beforeEach(() => {
    prisma = makePrismaMock();
    queryApiProvider = { method: 'QUERY_API', queryBill: jest.fn() } as unknown as jest.Mocked<BillProvider>;
    registry = { get: jest.fn().mockReturnValue(queryApiProvider) };
    service = new BillDiscoveryService(prisma as never, registry as never);
  });

  it('throws NotFoundException when the biller does not exist', async () => {
    prisma.biller.findUnique.mockResolvedValue(null);

    await expect(service.discoverBill({ userId: 'operator-1' }, 'biller-1', {})).rejects.toBeInstanceOf(NotFoundException);
  });

  describe('COLLECT_UPLOAD / SFTP_FILE billers (no synchronous fetch)', () => {
    it('returns discovered: false with no bill when no externalBillId is given', async () => {
      prisma.biller.findUnique.mockResolvedValue({ id: 'biller-1', activeSourceMethod: 'COLLECT_UPLOAD', organizationId: 'org-1' });

      const result = await service.discoverBill({ userId: 'operator-1' }, 'biller-1', {});

      expect(result).toEqual({ discovered: false, bill: null });
      expect(prisma.bill.findUnique).not.toHaveBeenCalled();
      expect(registry.get).not.toHaveBeenCalled();
    });

    it('returns whatever is already on file for a given externalBillId, without querying the biller', async () => {
      const existingBill = { id: 'bill-1', externalBillId: 'BILL-1' };
      prisma.biller.findUnique.mockResolvedValue({ id: 'biller-1', activeSourceMethod: 'SFTP_FILE', organizationId: 'org-1' });
      prisma.bill.findUnique.mockResolvedValue(existingBill);

      const result = await service.discoverBill({ userId: 'operator-1' }, 'biller-1', { externalBillId: 'BILL-1' });

      expect(result).toEqual({ discovered: false, bill: existingBill });
      expect(registry.get).not.toHaveBeenCalled();
    });
  });

  describe('QUERY_API billers', () => {
    it('throws NotFoundException when no active source config exists', async () => {
      prisma.biller.findUnique.mockResolvedValue({ id: 'biller-1', activeSourceMethod: 'QUERY_API', organizationId: 'org-1' });
      prisma.billSourceConfig.findUnique.mockResolvedValue(null);

      await expect(service.discoverBill({ userId: 'operator-1' }, 'biller-1', {})).rejects.toBeInstanceOf(NotFoundException);
    });

    it('throws NotFoundException when the source config exists but is inactive', async () => {
      prisma.biller.findUnique.mockResolvedValue({ id: 'biller-1', activeSourceMethod: 'QUERY_API', organizationId: 'org-1' });
      prisma.billSourceConfig.findUnique.mockResolvedValue({ isActive: false, config: {} });

      await expect(service.discoverBill({ userId: 'operator-1' }, 'biller-1', {})).rejects.toBeInstanceOf(NotFoundException);
    });

    it('returns discovered: false with the failure reason when the provider finds nothing', async () => {
      prisma.biller.findUnique.mockResolvedValue({ id: 'biller-1', activeSourceMethod: 'QUERY_API', organizationId: 'org-1' });
      prisma.billSourceConfig.findUnique.mockResolvedValue({ isActive: true, config: { baseUrl: 'https://x.test' } });
      queryApiProvider.queryBill.mockResolvedValue({ found: false, bills: [], failureReason: 'no bill on file' });

      const result = await service.discoverBill({ userId: 'operator-1' }, 'biller-1', { customerRef: '0555000111' });

      expect(result).toEqual({ discovered: false, bill: null, failureReason: 'no bill on file' });
    });

    it('upserts discovered bills keyed on externalBillId and returns the freshest copy', async () => {
      prisma.biller.findUnique.mockResolvedValue({ id: 'biller-1', activeSourceMethod: 'QUERY_API', organizationId: 'org-1' });
      prisma.billSourceConfig.findUnique.mockResolvedValue({ isActive: true, config: { baseUrl: 'https://x.test' } });
      queryApiProvider.queryBill.mockResolvedValue({
        found: true,
        bills: [{ externalBillId: 'BILL-1', amount: 15099, currency: 'LSL', description: 'Electricity' }],
      });
      const upsertedBill = { id: 'bill-1', externalBillId: 'BILL-1', amount: 15099, currency: 'LSL' };
      prisma.bill.upsert.mockResolvedValue(upsertedBill);

      const result = await service.discoverBill({ userId: 'operator-1' }, 'biller-1', { customerRef: '0555000111' });

      expect(prisma.bill.upsert).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({ externalBillId: 'BILL-1', billerId: 'biller-1' }),
          create: expect.objectContaining({ externalBillId: 'BILL-1', organization: expect.objectContaining({ connect: expect.objectContaining({ id: 'org-1' }) }), biller: expect.objectContaining({ connect: expect.objectContaining({ id: 'biller-1' }) }), amount: 15099, currency: 'LSL' }),
          update: expect.objectContaining({ amount: 15099, currency: 'LSL' }),
        }),
      );
      expect(result).toEqual({ discovered: true, bill: upsertedBill, bills: [upsertedBill] });
    });

    it('passes customerRef, externalBillId, and the source config through to the provider', async () => {
      prisma.biller.findUnique.mockResolvedValue({ id: 'biller-1', activeSourceMethod: 'QUERY_API', organizationId: 'org-1' });
      prisma.billSourceConfig.findUnique.mockResolvedValue({ isActive: true, config: { baseUrl: 'https://x.test' } });
      queryApiProvider.queryBill.mockResolvedValue({ found: false, bills: [] });

      await service.discoverBill({ userId: 'operator-1' }, 'biller-1', { customerRef: '0555000111', externalBillId: 'BILL-1' });

      expect(queryApiProvider.queryBill).toHaveBeenCalledWith({
        billerId: 'biller-1',
        customerRef: '0555000111',
        externalBillId: 'BILL-1',
        config: { baseUrl: 'https://x.test' },
      });
    });
  });
});
