import { PrismaClient } from '../../generated/prisma';
import type { PrismaService } from '../prisma/prisma.service';
import type { AuthUser } from '../auth/auth.types';
import { ApprovalsService } from './approvals.service';
import { FourEyesActions } from './four-eyes';

// Disposable database only — same guard as the CPS integration spec.
const databaseUrl = process.env['CPS_TEST_DATABASE_URL'];
if (databaseUrl) {
  const url = new URL(databaseUrl);
  if (!['localhost', '127.0.0.1'].includes(url.hostname) || url.port !== '55440' || url.pathname !== '/golink_cps_test') {
    throw new Error('Use disposable localhost:55440/golink_cps_test only');
  }
}

const user = (id: string, overrides: Partial<AuthUser> = {}): AuthUser => ({
  id, email: `${id}@test`, name: id, isSuperAdmin: true, permissions: [], permissionsRequiring4Eyes: [], merchantIds: [], ...overrides,
});

(databaseUrl ? describe : describe.skip)('Four-eyes approvals (PostgreSQL)', () => {
  let db: PrismaClient;
  let approvals: ApprovalsService;
  const executed: Array<Record<string, unknown>> = [];
  const alice = user('alice');
  const bob = user('bob');
  const merchantOp = user('mop', { isSuperAdmin: false, merchantIds: ['m1'], permissionsRequiring4Eyes: ['payments.cancel'] });

  beforeAll(async () => {
    db = new PrismaClient({ datasources: { db: { url: databaseUrl } } });
    await db.$connect();
  });
  afterAll(async () => db.$disconnect());
  beforeEach(async () => {
    await db.$executeRawUnsafe('TRUNCATE "ApprovalRequest", "SystemUser" CASCADE');
    for (const u of [alice, bob, merchantOp]) await db.systemUser.create({ data: { id: u.id, email: u.email, name: u.name } });
    executed.length = 0;
    approvals = new ApprovalsService(db as unknown as PrismaService);
    const record = async (p: Record<string, unknown>) => { executed.push(p); return { done: p['n'] }; };
    approvals.registerExecutor(FourEyesActions.CPS_SUBMIT, record);
    approvals.registerExecutor(FourEyesActions.PAYMENTS_CANCEL, record);
    approvals.registerExecutor(FourEyesActions.USER_UPDATE, record);
    approvals.registerExecutor(FourEyesActions.PAYOUTS_RUN, async () => { throw new Error('SFTP down'); });
  });

  const queue = (actor: AuthUser, action: string = FourEyesActions.CPS_SUBMIT, extra: object = {}) =>
    approvals.gate(actor, { action, resourceType: 'CpsBatch', payload: { n: 1 }, ...extra }) as Promise<{ queued: true; approvalRequest: { id: string } }>;

  it('queues money-moving actions even for super admins, and executes them only on approval', async () => {
    const res = await queue(alice);
    expect(res.queued).toBe(true);
    expect(executed).toHaveLength(0);
    const approved = await approvals.approve(bob, res.approvalRequest.id, 'checked file totals');
    expect(approved).toMatchObject({ status: 'APPROVED', reviewerId: 'bob', executionResult: { done: 1 }, executionError: null });
    expect(executed).toHaveLength(1);
  });

  it('never lets anyone approve or reject their own request — super admins included', async () => {
    const { approvalRequest } = await queue(alice);
    await expect(approvals.approve(alice, approvalRequest.id)).rejects.toThrow(/own request/);
    await expect(approvals.reject(alice, approvalRequest.id)).rejects.toThrow(/own request/);
    expect(executed).toHaveLength(0);
  });

  it('refuses merchant users as approvers', async () => {
    const { approvalRequest } = await queue(alice);
    await expect(approvals.approve(merchantOp, approvalRequest.id)).rejects.toThrow(/platform administrators/);
  });

  it('executes once even if approved twice concurrently', async () => {
    const { approvalRequest } = await queue(alice);
    const carol = user('carol');
    await db.systemUser.create({ data: { id: 'carol', email: 'carol@test', name: 'carol' } });
    const results = await Promise.allSettled([approvals.approve(bob, approvalRequest.id), approvals.approve(carol, approvalRequest.id)]);
    expect(results.filter((r) => r.status === 'fulfilled')).toHaveLength(1);
    expect(executed).toHaveLength(1);
  });

  it('refuses expired requests', async () => {
    const { approvalRequest } = await queue(alice);
    await db.approvalRequest.update({ where: { id: approvalRequest.id }, data: { expiresAt: new Date(Date.now() - 1000) } });
    await expect(approvals.approve(bob, approvalRequest.id)).rejects.toThrow(/expired/);
  });

  it('records an execution failure on the approved request instead of losing it', async () => {
    const { approvalRequest } = await queue(alice, FourEyesActions.PAYOUTS_RUN);
    const res = await approvals.approve(bob, approvalRequest.id);
    expect(res).toMatchObject({ status: 'APPROVED', executionError: 'SFTP down' });
    expect(res.executedAt).toBeTruthy();
  });

  it('runs role-flagged actions directly when the role does not flag them', async () => {
    const direct = await approvals.gate(alice, { action: FourEyesActions.PAYMENTS_CANCEL, resourceType: 'P', payload: { n: 7 } }, { rolePermission: 'payments.cancel' });
    expect(direct).toEqual({ done: 7 });
    const queued = await approvals.gate(merchantOp, { action: FourEyesActions.PAYMENTS_CANCEL, resourceType: 'P', payload: { n: 8 } }, { rolePermission: 'payments.cancel' });
    expect(queued).toMatchObject({ queued: true });
  });

  describe('break-glass', () => {
    it('lets the requester act alone with a reason, flags it until someone else acknowledges', async () => {
      const { approvalRequest } = await queue(alice);
      await expect(approvals.breakGlass(alice, approvalRequest.id, 'urgent')).rejects.toThrow(/at least 10/);
      await expect(approvals.breakGlass(bob, approvalRequest.id, 'not my request at all')).rejects.toThrow(/Only the requester/);

      const done = await approvals.breakGlass(alice, approvalRequest.id, 'Nedbank cut-off in 10 minutes, Bob unreachable');
      expect(done).toMatchObject({ status: 'APPROVED', breakGlass: true, acknowledgedAt: null, executionResult: { done: 1 } });
      expect(executed).toHaveLength(1);
      expect(await approvals.countUnacknowledgedBreakGlass()).toBe(1);

      await expect(approvals.acknowledge(alice, approvalRequest.id)).rejects.toThrow(/different administrator/);
      const acked = await approvals.acknowledge(bob, approvalRequest.id, 'Reviewed with Alice');
      expect(acked).toMatchObject({ acknowledgedById: 'bob' });
      expect(await approvals.countUnacknowledgedBreakGlass()).toBe(0);
    });

    it('is not available to merchant users', async () => {
      const { approvalRequest } = await queue(merchantOp);
      await expect(approvals.breakGlass(merchantOp, approvalRequest.id, 'please let me do it')).rejects.toThrow(/platform administrators/);
    });
  });

  it('cannot approve a change to your own account', async () => {
    const res = await approvals.gate(alice, { action: FourEyesActions.USER_UPDATE, resourceType: 'SystemUser', resourceId: 'bob', payload: { passwordHash: 'scrypt:x:y' } }) as { approvalRequest: { id: string } };
    await expect(approvals.approve(bob, res.approvalRequest.id)).rejects.toThrow(/your own account/);
  });

  it('masks password hashes when listing', async () => {
    await approvals.gate(alice, { action: FourEyesActions.USER_UPDATE, resourceType: 'SystemUser', resourceId: 'x', payload: { passwordHash: 'scrypt:salt:key' } });
    const [row] = await approvals.findAll(bob);
    expect(JSON.stringify(row.payload)).not.toContain('scrypt');
  });
});
