import { defineConfig, devices } from '@playwright/test';
import { nxE2EPreset } from '@nx/playwright/preset';
import { workspaceRoot } from '@nx/devkit';

export default defineConfig({
  ...nxE2EPreset(__filename, { testDir: './src' }),
  use: { baseURL: 'http://127.0.0.1:4400', trace: 'retain-on-failure', screenshot: 'only-on-failure' },
  workers: 1,
  webServer: {
    command: 'node apps/collect-portal-e2e/test-server.cjs',
    url: 'http://127.0.0.1:4400', reuseExistingServer: false, cwd: workspaceRoot,
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile-chromium', use: { ...devices['Pixel 5'] } },
  ],
});
