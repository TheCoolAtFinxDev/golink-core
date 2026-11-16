import { ConflictException, UnauthorizedException } from '@nestjs/common';
import { PrismaClient } from '../../generated/prisma';
import { PrismaService } from '../prisma/prisma.service';
import { PaymentsService } from './payments.service';
import { PaymentPollerService } from './payment-poller.service';
import { applyPaymentResult } from './payment-consistency';
import { DirectionDto, RailDto } from './dto/create-payment.dto';
import type { CreatePaymentDto } from './dto/create-payment.dto';

const databaseUrl = process.env['TRANSACT_IDEMPOTENCY_TEST_DATABASE_URL'];
if (databaseUrl) {
  const url = new URL(databaseUrl);
  if (!['localhost', '127.0.0.1'].includes(url.hostname) || url.port !== '55439' || url.pathname !== '/golink_idempotency_test') throw new Error('Use disposable localhost:55439/golink_idempotency_test only');
}
(databaseUrl ? describe : describe.skip)('Payment execution consistency (PostgreSQL)', () => {
  let db: PrismaClient;
  const callbackKey = 'test-callback-credential-at-least-32-characters';
  const oldCredentials = process.env['PSP_CALLBACK_CREDENTIALS'];
  const execute = jest.fn();
  const confirmOtp = jest.fn();
  const getStatus = jest.fn();
  const refund = jest.fn();
  const webhooks = { dispatch: jest.fn() };
  const registry = { get: () => ({ execute, confirmOtp, getStatus, refund, capabilities: new Set(['C2B']) }) };
  const publisher = { recordPaymentOutcome: jest.fn() };
  const service = () => new PaymentsService(db as PrismaService, registry as never, publisher as never, webhooks as never);
  const context = { merchantId: 'merchant', apiClientId: 'client', sourceSystem: 'GOLINK_COLLECT' };
  const input = (overrides: Partial<CreatePaymentDto> = {}): CreatePaymentDto => ({ direction: DirectionDto.DEBIT, rail: RailDto.ECOCASH, amountMinor: 1234, currency: 'LSL', payer: { name: 'Test', phone: '123' }, idempotencyKey: 'key', ...overrides });
  const success = { status: 'SUCCESS' as const, pspReference: 'provider-ref', failureReason: null, rawResponse: {} };
  const pending = { ...success, status: 'PENDING' as const };

  beforeAll(async () => { db = new PrismaClient({ datasources: { db: { url: databaseUrl } } }); await db.$connect(); });
  beforeEach(async () => {
    process.env['PSP_CALLBACK_CREDENTIALS'] = JSON.stringify([{ rail: 'ECOCASH', merchantId: 'merchant', key: callbackKey }]);
    await db.$executeRawUnsafe('TRUNCATE "DomainEventOutbox", "Merchant" CASCADE');
    await db.merchant.createMany({ data: [{ id: 'merchant', name: 'Merchant', slug: 'merchant' }, { id: 'recipient', name: 'Recipient', slug: 'recipient' }] });
    await db.apiClient.create({ data: { id: 'client', merchantId: 'merchant', name: 'Test', keyHash: 'test', keyPrefix: 'test', sourceSystem: 'GOLINK_COLLECT' } });
    await db.merchantPspConfig.create({ data: { merchantId: 'merchant', rail: 'ECOCASH', config: {} } });
    refund.mockReset().mockResolvedValue(pending);
    execute.mockReset().mockResolvedValue(success); confirmOtp.mockReset().mockResolvedValue(success); getStatus.mockReset().mockResolvedValue(pending);
    webhooks.dispatch.mockReset().mockResolvedValue(undefined);
  });
  afterAll(async () => { await db?.$disconnect(); if (oldCredentials === undefined) delete process.env['PSP_CALLBACK_CREDENTIALS']; else process.env['PSP_CALLBACK_CREDENTIALS'] = oldCredentials; });

  it('admits one provider execution for 20 concurrent requests and persists all splits before dispatch', async () => {
    execute.mockImplementation(async () => { expect(await db.paymentSplit.count()).toBe(1); return success; });
    const dto = input({ splits: [{ merchantId: 'recipient', amountMinor: 1234 }] });
    const results = await Promise.all(Array.from({ length: 20 }, () => service().submit(dto, context)));
    expect(new Set(results.map(r => r.id)).size).toBe(1);
    expect(execute).toHaveBeenCalledTimes(1);
    expect(await db.paymentExecution.count()).toBe(1);
    expect(await db.paymentInstruction.count({ where: { direction: 'CREDIT' } })).toBe(1);
    expect((await db.paymentSplit.findFirstOrThrow()).status).toBe('SETTLED');
  });

  it('returns the same payment for reordered JSON and rejects changed financial intent', async () => {
    const first = await service().submit(input(), context);
    expect((await service().submit(input({ payer: { phone: '123', name: 'Test' } }), context)).id).toBe(first.id);
    for (const changed of [{ amountMinor: 1235 }, { currency: 'USD' }, { payer: { phone: '456' } }, { metadata: { billId: 'other' } }]) {
      await expect(service().submit(input(changed), context)).rejects.toBeInstanceOf(ConflictException);
    }
    expect(execute).toHaveBeenCalledTimes(1);
  });

  it('rejects conflicting concurrent key reuse without executing both requests', async () => {
    const results = await Promise.allSettled([service().submit(input(), context), service().submit(input({ amountMinor: 2000 }), context)]);
    expect(results.filter(r => r.status === 'fulfilled')).toHaveLength(1);
    expect(results.filter(r => r.status === 'rejected')).toHaveLength(1);
    expect(execute).toHaveBeenCalledTimes(1);
  });

  it('rolls back the instruction, attempt and event if reservation cannot commit', async () => {
    await expect(service().submit(input(), { ...context, apiClientId: 'missing' })).rejects.toThrow();
    expect(await db.paymentInstruction.count()).toBe(0); expect(await db.paymentExecution.count()).toBe(0); expect(await db.domainEventOutbox.count()).toBe(0);
    expect(execute).not.toHaveBeenCalled();
  });

  it('retains a thrown provider outcome as unresolved across service restart and refuses retry/cancel', async () => {
    execute.mockRejectedValue(new Error('response lost after provider accepted'));
    const first = await service().submit(input(), context);
    expect(first.status).toBe('PROCESSING');
    expect((await service().submit(input(), context)).id).toBe(first.id);
    await expect(service().retry(first.id)).rejects.toBeInstanceOf(ConflictException);
    await expect(service().cancel(first.id)).rejects.toThrow();
    expect(execute).toHaveBeenCalledTimes(1);
    expect((await db.paymentExecution.findFirstOrThrow()).completedAt).toBeNull();
  });

  it('does not execute again after the PSP succeeds but result persistence fails', async () => {
    const update = jest.spyOn(db.paymentExecution, 'update').mockRejectedValueOnce(new Error('database disconnected'));
    await expect(service().submit(input(), context)).rejects.toThrow('database disconnected');
    update.mockRestore();
    expect((await service().submit(input(), context)).status).toBe('PROCESSING');
    expect(execute).toHaveBeenCalledTimes(1);
  });

  it('does not turn a committed success into failure when webhook delivery fails', async () => {
    webhooks.dispatch.mockRejectedValue(new Error('webhook unavailable'));
    expect((await service().submit(input(), context)).status).toBe('SUCCEEDED');
    expect((await service().submit(input(), context)).status).toBe('SUCCEEDED');
    expect(execute).toHaveBeenCalledTimes(1);
  });

  it('serializes duplicate callbacks, settles splits once, and rejects a late pending/failure result', async () => {
    execute.mockResolvedValue(pending);
    const first = await service().submit(input({ splits: [{ merchantId: 'recipient', amountMinor: 1234 }] }), context);
    const execution = await db.paymentExecution.findFirstOrThrow();
    getStatus.mockResolvedValue(success);
    await Promise.all(Array.from({ length: 10 }, () => service().handlePspCallback('ECOCASH', { transactionId: 'provider-ref', code: 0 }, 'merchant', callbackKey)));
    await applyPaymentResult(db as PrismaService, first.id, execution.id, pending);
    await applyPaymentResult(db as PrismaService, first.id, execution.id, { ...success, status: 'FAILED' });
    expect((await db.paymentInstruction.findUniqueOrThrow({ where: { id: first.id } })).status).toBe('SUCCEEDED');
    expect((await db.paymentExecution.findUniqueOrThrow({ where: { id: execution.id } })).status).toBe('SUCCESS');
    expect(await db.paymentInstruction.count({ where: { direction: 'CREDIT' } })).toBe(1);
    expect(webhooks.dispatch.mock.calls.filter(c => c[1] === 'payment.succeeded')).toHaveLength(1);
  });

  it('rolls result, split credits and outbox back together on a transaction crash', async () => {
    execute.mockResolvedValue(pending);
    const first = await service().submit(input({ splits: [{ merchantId: 'recipient', amountMinor: 1234 }] }), context);
    const execution = await db.paymentExecution.findFirstOrThrow();
    const before = await db.domainEventOutbox.count();
    const crash = { $transaction: (work: (tx: unknown) => Promise<unknown>) => db.$transaction(async tx => { await work(tx); throw new Error('crash before commit'); }) };
    await expect(applyPaymentResult(crash as unknown as PrismaService, first.id, execution.id, success)).rejects.toThrow('crash before commit');
    expect((await db.paymentInstruction.findUniqueOrThrow({ where: { id: first.id } })).status).toBe('PROCESSING');
    expect((await db.paymentExecution.findUniqueOrThrow({ where: { id: execution.id } })).status).toBe('PENDING');
    expect(await db.paymentInstruction.count({ where: { direction: 'CREDIT' } })).toBe(0);
    expect(await db.domainEventOutbox.count()).toBe(before);
  });

  it('keeps an unconfirmed payment unresolved after 24 hours and when status lookup throws', async () => {
    execute.mockResolvedValue(pending);
    const first = await service().submit(input(), context);
    await db.paymentInstruction.update({ where: { id: first.id }, data: { updatedAt: new Date(Date.now() - 25 * 3600000) } });
    const poller = new PaymentPollerService(db as PrismaService, registry as never, publisher as never, webhooks as never);
    await poller.pollProcessingPayments();
    expect(getStatus).toHaveBeenCalledTimes(1);
    getStatus.mockRejectedValue(new Error('status endpoint unavailable'));
    await poller.pollProcessingPayments();
    expect((await db.paymentInstruction.findUniqueOrThrow({ where: { id: first.id } })).status).toBe('PROCESSING');
    expect(execute).toHaveBeenCalledTimes(1);
  });

  it('allows only one OTP confirmation, including concurrent calls and restart after uncertainty', async () => {
    execute.mockResolvedValue(pending);
    const first = await service().submit(input(), context);
    confirmOtp.mockRejectedValue(new Error('confirmation result lost'));
    const results = await Promise.allSettled([service().confirmOtp(first.id, '123456', 'merchant'), service().confirmOtp(first.id, '123456', 'merchant')]);
    expect(results.filter(r => r.status === 'fulfilled')).toHaveLength(1);
    expect(confirmOtp).toHaveBeenCalledTimes(1);
    await expect(service().confirmOtp(first.id, '654321', 'merchant')).rejects.toBeInstanceOf(ConflictException);
    const execution = await db.paymentExecution.findFirstOrThrow();
    expect(JSON.stringify(execution.requestPayload)).not.toContain('123456');
    expect(execution.status).toBe('PENDING');
  });

  it('keeps a pending refund unresolved and blocks another refund request', async () => {
    const first = await service().submit(input(), context);
    const result = await service().refund(first.id, 'merchant');
    expect(result.status).toBe('PROCESSING');
    await expect(service().refund(first.id, 'merchant')).rejects.toThrow();
    expect(refund).toHaveBeenCalledTimes(1);
    expect((await db.paymentExecution.findFirstOrThrow({ where: { paymentInstructionId: result.id } })).completedAt).toBeNull();
  });

  it('does not persist transient card data or PSP config in the execution request payload', async () => {
    await service().submit(input(), context);
    const execution = await db.paymentExecution.findFirstOrThrow();
    expect(execution.requestPayload).toEqual({ paymentId: execution.paymentInstructionId, amountMinor: 1234, currency: 'LSL' });
  });
  it('rejects forged credentials before lookup or provider access', async () => {
    await expect(service().handlePspCallback('ECOCASH', { transactionId: 'provider-ref', code: 0 }, 'merchant', 'forged')).rejects.toBeInstanceOf(UnauthorizedException);
    expect(getStatus).not.toHaveBeenCalled();
  });

  it('does not trust a callback success claim while the provider reports pending', async () => {
    execute.mockResolvedValue(pending);
    const payment = await service().submit(input(), context);
    await service().handlePspCallback('ECOCASH', { transactionId: 'provider-ref', code: 0, message: 'success' }, 'merchant', callbackKey);
    expect((await db.paymentInstruction.findUniqueOrThrow({ where: { id: payment.id } })).status).toBe('PROCESSING');
    expect(getStatus).toHaveBeenCalledWith(expect.objectContaining({ merchantId: 'merchant', pspReference: 'provider-ref' }));
    expect(execute).toHaveBeenCalledTimes(1);
  });

  it('rejects references belonging to another merchant or rail', async () => {
    execute.mockResolvedValue(pending);
    const payment = await service().submit(input(), context);
    process.env['PSP_CALLBACK_CREDENTIALS'] = JSON.stringify([{ rail: 'ECOCASH', merchantId: 'recipient', key: callbackKey }, { rail: 'MPESA', merchantId: 'merchant', key: callbackKey }]);
    await expect(service().handlePspCallback('ECOCASH', { transactionId: 'provider-ref' }, 'recipient', callbackKey)).rejects.toBeInstanceOf(ConflictException);
    await expect(service().handlePspCallback('MPESA', { input_OriginalConversationID: 'provider-ref' }, 'merchant', callbackKey)).rejects.toBeInstanceOf(ConflictException);
    expect((await db.paymentInstruction.findUniqueOrThrow({ where: { id: payment.id } })).status).toBe('PROCESSING');
    expect(getStatus).not.toHaveBeenCalled();
  });

  it('rejects ambiguous references and malformed bodies without querying', async () => {
    execute.mockResolvedValue(pending);
    await service().submit(input(), context);
    await service().submit(input({ idempotencyKey: 'second' }), context);
    await expect(service().handlePspCallback('ECOCASH', { transactionId: 'provider-ref' }, 'merchant', callbackKey)).rejects.toBeInstanceOf(ConflictException);
    for (const body of [null, [], { transactionId: {} }, {}]) await expect(service().handlePspCallback('ECOCASH', body, 'merchant', callbackKey)).rejects.toThrow();
    expect(getStatus).not.toHaveBeenCalled();
  });

  it('rejects a callback for a superseded attempt', async () => {
    execute.mockResolvedValue(pending);
    const payment = await service().submit(input(), context);
    await db.paymentExecution.create({ data: { paymentInstructionId: payment.id, pspMerchantConfigId: (await db.merchantPspConfig.findFirstOrThrow()).id, attempt: 2, pspRail: 'ECOCASH', pspReference: 'new-ref', status: 'PENDING', requestPayload: {} } });
    await expect(service().handlePspCallback('ECOCASH', { transactionId: 'provider-ref' }, 'merchant', callbackKey)).rejects.toBeInstanceOf(ConflictException);
    expect(getStatus).not.toHaveBeenCalled();
  });

  it('audits reconciliation and reports missing references without sending a payment', async () => {
    execute.mockResolvedValue({ ...pending, pspReference: null });
    const payment = await service().submit(input(), context);
    expect(await service().reconcile(payment.id, 'operator')).toMatchObject({ status: 'PROCESSING', reason: 'MISSING_PROVIDER_REFERENCE' });
    expect(getStatus).not.toHaveBeenCalled();
    expect(execute).toHaveBeenCalledTimes(1);
    const audit = await db.apiLog.findFirstOrThrow({ where: { path: `/admin/payments/${payment.id}/reconcile` } });
    expect(audit.requestBody).toMatchObject({ actorId: 'operator', action: 'payments.reconcile' });
    expect(audit.statusCode).toBe(200);
    expect(await service().reconciliationQueue()).toEqual([expect.objectContaining({ id: payment.id })]);
  });

  it('settles once when callback, poller and operator reconciliation race', async () => {
    execute.mockResolvedValue(pending);
    const payment = await service().submit(input({ splits: [{ merchantId: 'recipient', amountMinor: 1234 }] }), context);
    await db.paymentInstruction.update({ where: { id: payment.id }, data: { updatedAt: new Date(Date.now() - 3600000) } });
    getStatus.mockResolvedValue({ ...success, pspReference: 'separate-transaction-id' });
    const poller = new PaymentPollerService(db as PrismaService, registry as never, publisher as never, webhooks as never);
    await Promise.all([service().reconcile(payment.id, 'operator'), service().handlePspCallback('ECOCASH', { transactionId: 'provider-ref', code: 999 }, 'merchant', callbackKey), poller.pollProcessingPayments()]);
    expect(await db.paymentInstruction.count({ where: { direction: 'CREDIT' } })).toBe(1);
    expect((await db.paymentExecution.findFirstOrThrow()).pspReference).toBe('provider-ref');
    expect(webhooks.dispatch.mock.calls.filter(c => c[1] === 'payment.succeeded')).toHaveLength(1);
    expect((await service().reconcile(payment.id, 'operator')).reason).toBe('ALREADY_TERMINAL');
    expect(execute).toHaveBeenCalledTimes(1);
    expect(await service().reconciliationQueue()).toEqual([]);
  });

  it('keeps provider errors and disabled configuration unresolved', async () => {
    execute.mockResolvedValue(pending);
    const payment = await service().submit(input(), context);
    getStatus.mockRejectedValue(new Error('unavailable'));
    expect(await service().reconcile(payment.id, 'operator')).toMatchObject({ status: 'PROCESSING', reason: 'PROVIDER_UNAVAILABLE' });
    await db.merchantPspConfig.updateMany({ data: { isActive: false } });
    expect((await service().reconcile(payment.id, 'operator')).reason).toBe('INACTIVE_PROVIDER_CONFIG');
    expect(getStatus).toHaveBeenCalledTimes(1);
  });

  it.each([RailDto.MPESA, RailDto.CPAY])('queries %s using stored correlation and ignores the callback status', async rail => {
    await db.merchantPspConfig.create({ data: { merchantId: 'merchant', rail, config: {} } });
    process.env['PSP_CALLBACK_CREDENTIALS'] = JSON.stringify([{ rail, merchantId: 'merchant', key: callbackKey }]);
    execute.mockResolvedValue(pending); getStatus.mockResolvedValue(success);
    const payment = await service().submit(input({ rail }), context);
    const body = rail === RailDto.MPESA ? { input_OriginalConversationID: 'provider-ref', input_ResultCode: 'failure' } : { extTransactionId: 'provider-ref', paymentRequestStatus: 'denied' };
    await service().handlePspCallback(rail, body, 'merchant', callbackKey);
    expect((await db.paymentInstruction.findUniqueOrThrow({ where: { id: payment.id } })).status).toBe('SUCCEEDED');
    expect(execute).toHaveBeenCalledTimes(1);
  });

  it('requires an audit record before operator reconciliation can query the provider', async () => {
    execute.mockResolvedValue(pending);
    const payment = await service().submit(input(), context);
    const create = jest.spyOn(db.apiLog, 'create').mockRejectedValueOnce(new Error('audit unavailable'));
    await expect(service().reconcile(payment.id, 'operator')).rejects.toThrow('audit unavailable');
    create.mockRestore();
    expect(getStatus).not.toHaveBeenCalled();
  });

});
