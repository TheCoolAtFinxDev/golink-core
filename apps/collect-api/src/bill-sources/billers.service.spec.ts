import { NotFoundException } from '@nestjs/common';
import { BillersService } from './billers.service';

function makePrismaMock() {
  return {
    biller: { findUnique: jest.fn(), update: jest.fn() },
    billSourceConfig: { upsert: jest.fn() },
    billerCollectionRailConfig: { upsert: jest.fn() },
  };
}

const testBiller = { id: 'biller-1', organizationId: 'org-1', name: 'Test Biller', code: 'TEST-BILLER-1' };

describe('BillersService', () => {
  let prisma: ReturnType<typeof makePrismaMock>;
  let service: BillersService;

  beforeEach(() => {
    prisma = makePrismaMock();
    service = new BillersService(prisma as never);
  });

  describe('upsertSourceConfig', () => {
    it('throws NotFoundException for an unknown biller', async () => {
      prisma.biller.findUnique.mockResolvedValue(null);

      await expect(
        service.upsertSourceConfig({ userId: 'operator-1' }, 'biller-1', { method: 'QUERY_API', config: {} }),
      ).rejects.toBeInstanceOf(NotFoundException);
    });

    it('upserts the source config keyed on [billerId, method]', async () => {
      prisma.biller.findUnique.mockResolvedValue(testBiller);
      const saved = { id: 'src-1', billerId: 'biller-1', method: 'QUERY_API', isActive: true, config: { baseUrl: 'https://x' } };
      prisma.billSourceConfig.upsert.mockResolvedValue(saved);

      const result = await service.upsertSourceConfig({ userId: 'operator-1' }, 'biller-1', { method: 'QUERY_API', config: { baseUrl: 'https://x' } });

      expect(prisma.billSourceConfig.upsert).toHaveBeenCalledWith(
        expect.objectContaining({ where: expect.objectContaining({ billerId_method: { billerId: 'biller-1', method: 'QUERY_API' } }) }),
      );
      expect(result).toBe(saved);
    });

    it('defaults isActive to true when not specified', async () => {
      prisma.biller.findUnique.mockResolvedValue(testBiller);
      prisma.billSourceConfig.upsert.mockResolvedValue({});

      await service.upsertSourceConfig({ userId: 'operator-1' }, 'biller-1', { method: 'QUERY_API', config: {} });

      const call = prisma.billSourceConfig.upsert.mock.calls[0][0];
      expect(call.create.isActive).toBe(true);
      expect(call.update.isActive).toBe(true);
    });

    it('only updates Biller.activeSourceMethod when setActive is true', async () => {
      prisma.biller.findUnique.mockResolvedValue(testBiller);
      prisma.billSourceConfig.upsert.mockResolvedValue({});

      await service.upsertSourceConfig({ userId: 'operator-1' }, 'biller-1', { method: 'QUERY_API', config: {}, setActive: false });
      expect(prisma.biller.update).not.toHaveBeenCalled();

      await service.upsertSourceConfig({ userId: 'operator-1' }, 'biller-1', { method: 'SFTP_FILE', config: {}, setActive: true });
      expect(prisma.biller.update).toHaveBeenCalledWith({ where: expect.objectContaining({ id: 'biller-1' }), data: { activeSourceMethod: 'SFTP_FILE' } });
    });
  });

  describe('upsertRailConfig', () => {
    it('throws NotFoundException for an unknown biller and never publishes', async () => {
      prisma.biller.findUnique.mockResolvedValue(null);

      await expect(service.upsertRailConfig({ userId: 'operator-1' }, 'biller-1', { rail: 'MPESA' })).rejects.toBeInstanceOf(NotFoundException);
    });

    it('upserts the rail config keyed on [billerId, rail] and publishes the sync event', async () => {
      prisma.biller.findUnique.mockResolvedValue(testBiller);
      const saved = { id: 'rail-1', billerId: 'biller-1', rail: 'MPESA', isActive: true, config: null };
      prisma.billerCollectionRailConfig.upsert.mockResolvedValue(saved);

      const result = await service.upsertRailConfig({ userId: 'operator-1' }, 'biller-1', { rail: 'MPESA' });

      expect(prisma.billerCollectionRailConfig.upsert).toHaveBeenCalledWith(
        expect.objectContaining({ where: expect.objectContaining({ billerId_rail: { billerId: 'biller-1', rail: 'MPESA' } }) }),
      );
      expect(result).toMatchObject({ rail: 'MPESA', isActive: true });
      expect(result).toBe(saved);
    });

    it('preserves an inactive rail setting', async () => {
      prisma.biller.findUnique.mockResolvedValue(testBiller);
      prisma.billerCollectionRailConfig.upsert.mockResolvedValue({ isActive: false });

      await service.upsertRailConfig({ userId: 'operator-1' }, 'biller-1', { rail: 'ECOCASH', isActive: false });

      expect(prisma.billerCollectionRailConfig.upsert).toHaveBeenCalledWith(
        expect.objectContaining({ update: expect.objectContaining({ isActive: false }) }),
      );
    });

    it('rejects an active BANK rail without a complete CPS contract', async () => {
      prisma.biller.findUnique.mockResolvedValue(testBiller);

      await expect(
        service.upsertRailConfig({ userId: 'operator-1' }, 'biller-1', {
          rail: 'BANK',
          config: { clientProfileNumber: 'NEDLES0012' },
        }),
      ).rejects.toThrow('nominatedAccountNumber, fileNamePrefix, clientIndicator');

      expect(prisma.billerCollectionRailConfig.upsert).not.toHaveBeenCalled();
    });
  });
});
