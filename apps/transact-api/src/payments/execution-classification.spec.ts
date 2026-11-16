import { SubscriptionsService } from '../subscriptions/subscriptions.service';
import { PayoutsService } from '../payouts/payouts.service';
import { ThreeDsController } from '../three-ds/three-ds.controller';

describe('Execution classification at scheduler boundaries', () => {
  const outcome = { status: 'SUCCESS', pspReference: 'test-ref', rawResponse: {} };
  it.each([
    ['CARD', { kind: 'CARD', transactionIndex: 'token' }, 'CARD_MIT'],
    ['MPESA', { kind: 'MOBILE_WALLET', mobileNumber: '123' }, 'C2B'],
  ])('classifies a %s subscription before calling its provider', async (rail, method, expected) => {
    const execute = jest.fn().mockResolvedValue(outcome);
    const db = {
      subscription: { findMany: jest.fn().mockResolvedValue([{ id: 'sub', merchantId: 'merchant', rail, amount: 12, currency: 'LSL', nextRunAt: new Date(), interval: 'MONTHLY', storedPaymentMethod: { id: 'method', ...method } }]), update: jest.fn() },
      paymentInstruction: { findUnique: jest.fn().mockResolvedValue(null), create: jest.fn().mockResolvedValue({ id: 'payment' }), update: jest.fn() },
      merchantPspConfig: { findUnique: jest.fn().mockResolvedValue({ id: 'config', isActive: true, config: {} }) },
      apiClient: { findFirst: jest.fn().mockResolvedValue({ id: 'client' }) },
      paymentExecution: { create: jest.fn().mockResolvedValue({ id: 'execution' }), update: jest.fn() },
      $transaction: jest.fn(),
    };
    // The mock doubles as the transaction client.
    db.$transaction.mockImplementation((fn: (tx: unknown) => unknown) => fn(db));
    Object.assign(db.subscription, { updateMany: jest.fn().mockResolvedValue({ count: 1 }) });
    const service = new SubscriptionsService(db as never, { get: () => ({ execute }) } as never, { recordPaymentOutcome: jest.fn() } as never, { dispatch: jest.fn() } as never);
    await service.runDue();
    expect(execute).toHaveBeenCalledWith(expect.objectContaining({ transactionType: expected, direction: 'DEBIT', amountMinor: 1200 }));
  });

  it.each([
    ['MPESA', { phone: '123' }, 'B2C'],
    ['MPESA', { shortCode: '123' }, 'B2B'],
    ['EFT', { accountNumber: '123' }, 'EFT_BATCH'],
  ])('classifies a %s payout with %j', async (rail, payee, expected) => {
    const execute = jest.fn().mockResolvedValue(outcome);
    const db = {
      paymentInstruction: { findMany: jest.fn().mockResolvedValue([{ id: 'payment', merchantId: 'merchant', rail, payee, payer: {}, amount: 12, currency: 'LSL' }]), update: jest.fn() },
      storedPaymentMethod: { findFirst: jest.fn().mockResolvedValue({ walletRail: rail }) },
      paymentSplit: { findFirst: jest.fn().mockResolvedValue(null) },
      merchantPspConfig: { findUnique: jest.fn().mockResolvedValue({ id: 'config', isActive: true, config: {} }) },
      paymentExecution: { findFirst: jest.fn().mockResolvedValue(null), create: jest.fn().mockResolvedValue({ id: 'execution' }), update: jest.fn() },
    };
    const service = new PayoutsService(db as never, { get: () => ({ execute }) } as never, { dispatch: jest.fn() } as never, { recordPaymentOutcome: jest.fn() } as never);
    expect((await service.run()).succeeded).toBe(1);
    expect(execute).toHaveBeenCalledWith(expect.objectContaining({ transactionType: expected, direction: 'CREDIT', amountMinor: 1200 }));
  });

  it.each(['ACTIVE', 'PAUSED', 'CANCELLED', 'EXHAUSTED'])('keeps legacy subscription onboarding unavailable for %s', async status => {
    const initiateSession = jest.fn();
    const controller = new ThreeDsController({ initiateSession } as never, { subscription: { findUnique: jest.fn().mockResolvedValue({ status }) } } as never, {} as never, {} as never);
    await expect(controller.initSubscription({ subscriptionId: 'sub' } as never, {} as never)).rejects.toThrow('Direct subscription card onboarding is not supported');
    expect(initiateSession).not.toHaveBeenCalled();
  });
});
