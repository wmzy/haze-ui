import * as path from 'path';
import { fileURLToPath } from 'url';

import { defineConfig, devices } from '@playwright/test';

const repoRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '..'
);
export default defineConfig({
  testDir: '.',
  outputDir: './test-results',
  snapshotDir: './__snapshots__',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 2 : undefined,
  reporter: [
    ['list'],
    ['html', { open: 'never' }],
  ],
  use: {
    baseURL: 'http://127.0.0.1:5199',
    trace: 'on-first-retry',
  },
  expect: {
    toHaveScreenshot: {
      maxDiffPixelRatio: 0.02,
    },
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
      testIgnore: /mobile(-overlays)?\.spec\.ts$/,
    },
    {
      name: 'chromium-mobile',
      use: { ...devices['Pixel 7'] },
      testMatch: /mobile(-overlays)?\.spec\.ts$/,
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
      testMatch: /(floating-collision|popover|dialog|dropdown-menu|rtl|keyboard-critical)\.spec\.ts$/,
    },
    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
      testMatch: /(floating-collision|popover|dialog|dropdown-menu|rtl|keyboard-critical)\.spec\.ts$/,
    },
  ],
  webServer: {
    // pnpm exec, not npx: npm 11.21+ breaks npx for pnpm .bin shims on Windows (npm/cli#10344).
    command: 'pnpm exec vite --config e2e/vite.config.mts --port 5199',
    url: 'http://127.0.0.1:5199',
    cwd: repoRoot,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
