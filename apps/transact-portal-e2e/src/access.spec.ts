import { expect, Page, test } from '@playwright/test';

/**
 * Who sees what. A deploy gate: run against the target before every Transact portal deploy
 * (see documentation/GoLink_Sandbox_Runtime.md). It would have caught the empty-sidebar regression.
 *
 *   BASE_URL=https://sandbox.transact.golink.co.ls \
 *   E2E_ADMIN_EMAIL=… E2E_ADMIN_PASSWORD=… E2E_MERCHANT_EMAIL=… E2E_MERCHANT_PASSWORD=… \
 *   npx playwright test -c apps/transact-portal-e2e/playwright.config.ts access --project=chromium
 *
 * Credentials come from the environment only — never commit them.
 */
const admin = { email: process.env['E2E_ADMIN_EMAIL'], password: process.env['E2E_ADMIN_PASSWORD'] };
const merchant = { email: process.env['E2E_MERCHANT_EMAIL'], password: process.env['E2E_MERCHANT_PASSWORD'] };

async function signIn(page: Page, email: string, password: string) {
  await page.goto('/auth/login');
  await page.fill('#email', email);
  await page.fill('#password-input', password);
  await page.click('button[type=submit]');
  await expect(page.locator('#navbar-nav')).toBeVisible({ timeout: 15_000 });
}

const sidebar = async (page: Page) => (await page.locator('#navbar-nav').innerText()).replace(/\s+/g, ' ');

test.describe('super admin', () => {
  test.skip(!admin.email || !admin.password, 'E2E_ADMIN_EMAIL / E2E_ADMIN_PASSWORD not set');

  test('sees platform and admin menus', async ({ page }) => {
    await signIn(page, admin.email!, admin.password!);
    const menu = await sidebar(page);
    for (const item of ['Dashboard', 'Merchants', 'Payments', 'CPS Batches', 'Approvals', 'Users', 'Roles']) {
      expect(menu, `sidebar should list ${item}`).toContain(item);
    }
  });
});

test.describe('merchant user', () => {
  test.skip(!merchant.email || !merchant.password, 'E2E_MERCHANT_EMAIL / E2E_MERCHANT_PASSWORD not set');

  test('sees merchant menus only, and is kept out of admin pages', async ({ page }) => {
    await signIn(page, merchant.email!, merchant.password!);
    const menu = await sidebar(page);
    expect(menu).toContain('Merchants');
    expect(menu).toContain('Payments');
    expect(menu).not.toMatch(/\bUsers\b|\bRoles\b/);

    await page.goto('/portal/users');
    await expect(page).toHaveURL(/\/portal\/dashboard/);
    await page.goto('/portal/roles');
    await expect(page).toHaveURL(/\/portal\/dashboard/);
  });

  test('sees only their own merchant and no platform-only buttons', async ({ page }) => {
    await signIn(page, merchant.email!, merchant.password!);
    await page.goto('/portal/merchants');
    await expect(page.locator('table tbody tr')).toHaveCount(1);
    await expect(page.locator('button', { hasText: /new merchant|create merchant/i })).toHaveCount(0);
    await page.locator('table tbody tr').first().click();
    await expect(page.locator('button', { hasText: 'Suspend' })).toHaveCount(0);
  });
});
