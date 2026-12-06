import { test, expect, Page } from '@playwright/test';
import { randomUUID } from 'node:crypto';
// Generated clients stay runtime-only so this test project does not compile API source.
const { PrismaClient } = require('../../collect-api/generated/prisma');
const bcrypt = require('bcrypt');

const databaseUrl = process.env['COLLECT_PORTAL_TEST_DATABASE_URL'];
if (databaseUrl) {
  const url = new URL(databaseUrl);
  if (!['127.0.0.1', 'localhost'].includes(url.hostname) || url.port !== '55439' || url.pathname !== '/golink_portal_test') throw new Error('Use disposable localhost:55439/golink_portal_test only');
}
const prefix = `portal-${randomUUID()}`;
const id = (key: string) => `${prefix}-${key}`;
const password = 'Portal-test-password-only';
let db: InstanceType<typeof PrismaClient>;
async function login(page: Page, role = 'operator') {
  await page.goto('/login');
  await page.getByLabel('Email address').fill(`${id(role)}@example.test`);
  await page.getByLabel('Password', { exact: true }).fill(password);
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Your organizations' })).toBeVisible();
}

test.describe('Collect journey with real API and PostgreSQL', () => {
  test.skip(!databaseUrl, 'Set COLLECT_PORTAL_TEST_DATABASE_URL to enable isolated integration tests');
  test.beforeAll(async ({ request }) => {
    db = new PrismaClient({ datasources: { db: { url: databaseUrl } } });
    await db.$connect();
    await expect.poll(async () => (await request.get('/api/auth/me')).status(), { timeout: 30000 }).toBe(401);
    const passwordHash = await bcrypt.hash(password, 4);
    await db.organization.createMany({ data: [
      { id: id('a'), code: id('a'), name: 'Mountain Collections', type: 'BILLER' },
      { id: id('b'), code: id('b'), name: 'Private Organization', type: 'BILLER' },
      { id: id('inactive'), code: id('inactive'), name: 'Inactive Organization', type: 'BILLER', isActive: false },
    ] });
    for (const role of ['operator', 'viewer', 'revoked']) {
      await db.systemUser.create({ data: { id: id(role), name: role, email: `${id(role)}@example.test`, passwordHash,
        memberships: { create: [ { organizationId: id('a'), role: role === 'viewer' ? 'VIEWER' : 'OPERATOR' }, { organizationId: id('inactive'), role: 'OWNER' } ] },
      } });
    }
    await db.biller.createMany({ data: ['a', 'b'].map(key => ({ id: id(`biller-${key}`), code: id(`biller-${key}`), name: `Biller ${key}`, organizationId: id(key), defaultCurrency: 'LSL' })) });
    await db.customer.create({ data: { id: id('foreign'), email: `${id('foreign')}@example.test`, name: 'Private customer', organizationId: id('b') } });
    await db.bill.create({ data: { id: id('foreign-bill'), externalBillId: id('foreign-bill'), organizationId: id('b'), billerId: id('biller-b'), customerId: id('foreign'), amount: 100, currency: 'LSL' } });
    await db.customer.createMany({ data: Array.from({ length: 21 }, (_, i) => ({ id: id(`customer-${i}`), organizationId: id('a'), email: `${id(`customer-${i}`)}@example.test`, name: `Existing customer ${i}` })) });
  });
  test.afterAll(async () => {
    if (!db) return;
    await db.paymentProjection.deleteMany({ where: { bill: { organizationId: { startsWith: prefix } } } });
    await db.bill.deleteMany({ where: { organizationId: { startsWith: prefix } } });
    await db.customer.deleteMany({ where: { organizationId: { startsWith: prefix } } });
    await db.biller.deleteMany({ where: { organizationId: { startsWith: prefix } } });
    await db.organizationMembership.deleteMany({ where: { userId: { startsWith: prefix } } });
    await db.systemUser.deleteMany({ where: { id: { startsWith: prefix } } });
    await db.organization.deleteMany({ where: { id: { startsWith: prefix } } });
    await db.$disconnect();
  });

  test('creates a customer and bill, then sees a payment delivered through the real consumer', async ({ page }, testInfo) => {
    await login(page);
    await expect(page.getByText('Private Organization')).toHaveCount(0);
    await expect(page.getByText('Inactive Organization')).toHaveCount(0);
    await page.getByRole('link', { name: /Mountain Collections/ }).click();
    await page.getByRole('button', { name: 'Next', exact: true }).click();
    await expect(page.getByText(/Page 2 of/)).toBeVisible();
    await page.getByRole('button', { name: 'Previous', exact: true }).click();
    await page.getByRole('button', { name: '+ New customer', exact: true }).click();
    await page.getByLabel('Full name').fill('Mpho Test');
    await page.getByLabel('Email address').fill(`${id('new')}@example.test`);
    await page.getByRole('button', { name: 'Create customer', exact: true }).click();
    await page.getByRole('link', { name: 'Create bill for Mpho Test →' }).click();
    await page.getByLabel('Bill reference').fill(id('invoice'));
    await page.getByLabel(/^Amount/).fill('12.345');
    await expect(page.getByRole('button', { name: 'Create bill', exact: true })).toBeDisabled();
    await page.getByLabel(/^Amount/).fill('12.34');
    await page.getByRole('button', { name: 'Create bill', exact: true }).click();
    await expect(page.getByRole('heading', { name: id('invoice') })).toBeVisible();
    await expect(page.getByText('No payments recorded yet')).toBeVisible();
    const bill = await db.bill.findUniqueOrThrow({ where: { externalBillId: id('invoice') } });
    expect(bill.amount).toBe(1234); expect(bill.organizationId).toBe(id('a'));
    const Redis = require('ioredis');
    const redis = new Redis(process.env['COLLECT_PORTAL_TEST_REDIS_URL'] || 'redis://127.0.0.1:56379/12');
    try {
      await redis.xadd('golink.transact.events', '*', 'event', JSON.stringify({
        id: randomUUID(), type: 'transact.payment.status_changed', source: 'transact-api', subject: `payment:${id('payment')}`, version: 2, occurredAt: new Date().toISOString(),
        payload: { paymentId: id('payment'), merchantId: 'test-merchant', billId: bill.id, amount: 1234, currency: 'LSL', rail: 'MPESA', newStatus: 'SUCCEEDED', pspReference: 'TEST-RECEIPT', failureReason: null },
      }));
      await expect.poll(async () => (await db.bill.findUnique({ where: { id: bill.id } })).status).toBe('PAID');
    } finally { redis.disconnect(); }
    await page.getByRole('button', { name: 'Refresh status' }).click();
    await expect(page.getByText('PAID', { exact: true })).toBeVisible();
    await expect(page.getByRole('cell', { name: 'SUCCEEDED', exact: true })).toBeVisible();
    await expect(page.getByRole('cell', { name: 'TEST-RECEIPT', exact: true })).toBeVisible();
    await page.screenshot({ path: testInfo.outputPath('paid-bill.png'), fullPage: true });
    await page.reload();
    await expect(page.getByText('PAID', { exact: true })).toBeVisible();
    await page.getByRole('button', { name: 'Sign out' }).click();
    await expect(page).toHaveURL(/\/login$/);
    expect(await page.evaluate(() => sessionStorage.getItem('collect.session'))).toBeNull();
  });

  test('enforces viewer access, including direct API mutation and foreign URLs', async ({ page }) => {
    await login(page, 'viewer');
    await page.getByRole('link', { name: /Mountain Collections/ }).click();
    await expect(page.getByText('You have read-only access')).toBeVisible();
    await expect(page.getByRole('button', { name: '+ New customer' })).toHaveCount(0);
    const token = await page.evaluate(() => sessionStorage.getItem('collect.session'));
    const response = await page.request.post('/api/customers', { headers: { Authorization: `Bearer ${token}` }, data: { organizationId: id('a'), name: 'Forbidden', email: `${id('forbidden')}@example.test` } });
    expect(response.status()).toBe(404);
    await page.goto(`/organizations/${id('b')}/customers`);
    await expect(page.getByRole('heading', { name: 'Your organizations' })).toBeVisible();
    await page.goto(`/organizations/${id('a')}/bills/${id('foreign-bill')}`);
    await expect(page.getByRole('alert')).toContainText('unavailable');
    await expect(page.getByText('Private customer')).toHaveCount(0);
    expect((await page.request.get(`/api/bills/${id('foreign-bill')}`, { headers: { Authorization: `Bearer ${token}` } })).status()).toBe(404);
  });

  test('removes access after membership revocation and rejects an expired session', async ({ page }) => {
    await login(page, 'revoked');
    await db.organizationMembership.updateMany({ where: { userId: id('revoked') }, data: { isActive: false } });
    await page.goto(`/organizations/${id('a')}/customers`);
    await expect(page.getByRole('heading', { name: 'No organization access yet' })).toBeVisible();
    const expiredToken = require('jsonwebtoken').sign({ sub: id('revoked') }, 'collect-portal-test-only-secret', { expiresIn: -1 });
    await page.evaluate(token => sessionStorage.setItem('collect.session', token), expiredToken);
    await page.reload();
    await expect(page.getByRole('heading', { name: 'Sign in to Collect' })).toBeVisible();
    expect(await page.evaluate(() => sessionStorage.getItem('collect.session'))).toBeNull();
  });
});
