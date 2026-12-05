import { test, expect } from '@playwright/test';

test('requires sign in and shows an accessible mobile-friendly login', async ({ page }) => {
  await page.goto('/organizations/foreign/customers');
  await expect(page).toHaveURL(/\/login$/);
  await expect(page.getByRole('heading', { name: 'Sign in to Collect' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Sign in', exact: true })).toBeDisabled();
  await expect(page.getByLabel('Email address')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

test('shows login errors without revealing server internals', async ({ page }) => {
  await page.route('**/api/auth/login', route => route.fulfill({ status: 401, json: { message: 'Private database details' } }));
  await page.goto('/login');
  await page.getByLabel('Email address').fill('user@example.test');
  await page.getByLabel('Password', { exact: true }).fill('invalid');
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  await expect(page.getByRole('alert')).toContainText('Unable to sign in');
  await expect(page.getByRole('alert')).not.toContainText('Private database');
  await expect(page.getByLabel('Password', { exact: true })).toHaveValue('');
});
