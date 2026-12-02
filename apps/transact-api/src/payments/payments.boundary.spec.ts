import { Test } from '@nestjs/testing';
import type { INestApplication, ExecutionContext } from '@nestjs/common';
import { AdminPaymentsController, PspCallbackController } from './payments.controller';
import { PaymentsService } from './payments.service';
import { ApprovalsService } from '../approvals/approvals.service';
import { AdminJwtGuard } from '../admin-auth/admin-jwt.guard';
import { PermissionGuard } from '../auth/guards/permission.guard';
import { authenticateCallback } from './callback-auth';

describe('Payment HTTP boundaries', () => {
  let app: INestApplication;
  let baseUrl: string;
  async function call(path: string, method = 'POST', headers: Record<string, string> = {}) {
    return fetch(`${baseUrl}${path}`, { method, headers: { 'content-type': 'application/json', ...headers }, ...(method === 'POST' ? { body: '{}' } : {}) });
  }
  const previous = process.env['PSP_CALLBACK_CREDENTIALS'];
  const key = 'test-gateway-secret-long-enough-for-authentication';
  const payments = {
    reconciliationQueue: jest.fn().mockResolvedValue([]),
    reconcile: jest.fn().mockResolvedValue({ status: 'PROCESSING' }),
    findOneAdmin: jest.fn(async (id: string) => ({ id, merchantId: id === 'foreign' ? 'other-merchant' : 'merchant' })),
    handlePspCallback: jest.fn(async (rail: string, _body: unknown, merchant: unknown, credential: unknown) => {
      authenticateCallback(rail, merchant, credential);
      return { accepted: true };
    }),
  };
  beforeAll(async () => {
    process.env['PSP_CALLBACK_CREDENTIALS'] = JSON.stringify(['MPESA', 'CPAY', 'ECOCASH'].map(rail => ({ rail, merchantId: 'merchant', key })));
    const module = await Test.createTestingModule({
      controllers: [AdminPaymentsController, PspCallbackController],
      providers: [{ provide: PaymentsService, useValue: payments }, { provide: ApprovalsService, useValue: { registerExecutor: jest.fn() } }, PermissionGuard],
    }).overrideGuard(AdminJwtGuard).useValue({
      // JWT verification is outside this test; exercise real permission metadata/guard.
      canActivate(context: ExecutionContext) {
        const req = context.switchToHttp().getRequest();
        const role = req.headers['x-test-role'];
        if (!['viewer', 'operator', 'platform'].includes(role)) return false;
        req.user = {
          id: 'operator-id',
          isSuperAdmin: role === 'platform',
          permissions: role === 'operator' ? ['payments.read', 'payments.reconcile'] : ['payments.read'],
          merchantIds: ['merchant'],
        };
        return true;
      },
    }).compile();
    app = module.createNestApplication();
    await app.listen(0, '127.0.0.1');
    baseUrl = await app.getUrl();
  });
  beforeEach(() => jest.clearAllMocks());
  afterAll(async () => { await app?.close(); if (previous === undefined) delete process.env['PSP_CALLBACK_CREDENTIALS']; else process.env['PSP_CALLBACK_CREDENTIALS'] = previous; });

  it.each(['mpesa', 'ecocash', 'cpay'])('requires callback credentials on the %s route', async rail => {
    expect((await call(`/psp/${rail}/callback`)).status).toBe(401);
    expect((await call(`/psp/${rail}/callback`, 'POST', { 'x-callback-merchant-id': 'merchant', 'x-callback-key': key })).status).toBe(200);
    expect(payments.handlePspCallback).toHaveBeenLastCalledWith(rail.toUpperCase(), {}, 'merchant', key);
  });
  it('denies unauthenticated access and a viewer attempting reconciliation', async () => {
    expect((await call('/admin/payments/id/reconcile')).status).toBe(403);
    expect((await call('/admin/payments/id/reconcile', 'POST', { 'x-test-role': 'viewer' })).status).toBe(403);
    expect(payments.reconcile).not.toHaveBeenCalled();
  });
  it('permits an authorized operator and passes the authenticated actor', async () => {
    expect((await call('/admin/payments/id/reconcile', 'POST', { 'x-test-role': 'operator' })).status).toBe(200);
    expect(payments.reconcile).toHaveBeenCalledWith('id', 'operator-id');
  });
  it("hides another merchant's payment from a scoped operator", async () => {
    expect((await call('/admin/payments/foreign/reconcile', 'POST', { 'x-test-role': 'operator' })).status).toBe(404);
    expect((await call('/admin/payments/foreign', 'GET', { 'x-test-role': 'operator' })).status).toBe(404);
    expect(payments.reconcile).not.toHaveBeenCalled();
  });
  it('keeps the cross-merchant reconciliation queue platform-only', async () => {
    expect((await call('/admin/payments/reconciliation', 'GET', { 'x-test-role': 'operator' })).status).toBe(403);
  });
  it('routes the queue ahead of the payment detail route', async () => {
    const response = await call('/admin/payments/reconciliation?limit=20&offset=10', 'GET', { 'x-test-role': 'platform' });
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual([]);
    expect(payments.reconciliationQueue).toHaveBeenCalledWith(20, 10);
  });
});
