import { createGolinkDomainEvent, GolinkEventType } from '@golink-suite/domain-events';
import type { CollectBillerRailConfiguredPayload, GolinkDomainEvent } from '@golink-suite/domain-events';
import { RedisConsumerService } from './redis-consumer.service';

const payload: CollectBillerRailConfiguredPayload = {
  billerId: 'biller-1', organizationId: 'org-1', billerName: 'Biller', billerCode: 'TEST', rail: 'MPESA', isActive: true,
};

describe('Transactional biller rail application', () => {
  const tx = {
    $executeRawUnsafe: jest.fn(),
    merchant: { findUnique: jest.fn(), create: jest.fn(), update: jest.fn() },
    merchantPspConfig: { upsert: jest.fn(), updateMany: jest.fn() },
  };
  let service: RedisConsumerService;
  const apply = (p: CollectBillerRailConfiguredPayload) => (service as unknown as {
    applyRail(tx: unknown, event: GolinkDomainEvent): Promise<void>;
  }).applyRail(tx, createGolinkDomainEvent(GolinkEventType.CollectBillerRailConfigured, 'collect-api', `biller:${p.billerId}`, p));

  beforeEach(() => {
    jest.resetAllMocks();
    service = new RedisConsumerService({ get: jest.fn() } as never, {} as never);
    tx.merchant.findUnique.mockResolvedValue(null);
    tx.merchant.create.mockResolvedValue({ id: 'merchant-1' });
  });

  it('creates the linked merchant with a unique slug', async () => {
    tx.merchant.findUnique.mockResolvedValueOnce(null).mockResolvedValueOnce({ id: 'other' }).mockResolvedValueOnce(null);
    await apply(payload);
    expect(tx.merchant.create).toHaveBeenCalledWith({ data: { name: 'Biller', slug: 'biller-test-1', type: 'BILLER', collectBillerId: 'biller-1', collectOrganizationId: 'org-1' } });
  });

  it('updates the linked merchant without duplicating it', async () => {
    tx.merchant.findUnique.mockResolvedValue({ id: 'merchant-1' });
    await apply({ ...payload, billerName: 'Renamed' });
    expect(tx.merchant.update).toHaveBeenCalledWith({ where: { id: 'merchant-1' }, data: { name: 'Renamed', collectOrganizationId: 'org-1' } });
    expect(tx.merchant.create).not.toHaveBeenCalled();
  });

  it('maps a complete active BANK config to EFT', async () => {
    const config = { clientProfileNumber: 'TEST', nominatedAccountNumber: '123', fileNamePrefix: 'TEST', clientIndicator: 'IC' };
    await apply({ ...payload, rail: 'BANK', config });
    expect(tx.merchantPspConfig.upsert).toHaveBeenCalledWith({
      where: { merchantId_rail: { merchantId: 'merchant-1', rail: 'EFT' } },
      create: { merchantId: 'merchant-1', rail: 'EFT', isActive: true, config }, update: { isActive: true, config },
    });
  });

  it('rejects incomplete active CPS config before creating a merchant', async () => {
    await expect(apply({ ...payload, rail: 'BANK', config: {} })).rejects.toThrow();
    expect(tx.merchant.create).not.toHaveBeenCalled();
  });

  it('disables EFT without requiring a new credential payload', async () => {
    tx.merchant.findUnique.mockResolvedValue({ id: 'merchant-1' });
    await apply({ ...payload, rail: 'BANK', isActive: false });
    expect(tx.merchantPspConfig.updateMany).toHaveBeenCalledWith({ where: { merchantId: 'merchant-1', rail: 'EFT' }, data: { isActive: false } });
  });
});
