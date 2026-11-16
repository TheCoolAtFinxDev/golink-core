import { RedisPublisherService } from './redis-publisher.service';

describe('Payment outcome enrichment', () => {
  it('does not turn a committed outcome into a provider failure when enrichment is unavailable', async () => {
    const prisma = { $executeRawUnsafe: jest.fn().mockRejectedValue(new Error('database unavailable')) };
    const publisher = new RedisPublisherService({} as never, prisma as never);
    await expect(publisher.recordPaymentOutcome({
      paymentId: 'payment', merchantId: 'merchant', billId: null, rail: 'MPESA',
      previousStatus: 'PROCESSING', newStatus: 'SUCCEEDED', pspReference: 'ref', failureReason: null,
    })).resolves.toBeUndefined();
    expect(prisma.$executeRawUnsafe).toHaveBeenCalledTimes(1);
  });
});
