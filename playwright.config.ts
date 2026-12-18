import { defineConfig, devices } from '@playwright/test'
import 'dotenv/config'

/**
 * Two kinds of suites:
 *  - `unit`: pure TypeScript checks (no browser, no server).
 *  - `e2e`:  browser + HTTP checks against a running site. By default a dev server
 *            is started (or reused) on :3000; set PLAYWRIGHT_BASE_URL to test a
 *            production build (`npm run build && npm start`) or a preview deployment.
 *
 * E2E tests need a database with the seed + WordPress import loaded (see README).
 */
const baseURL = process.env.PLAYWRIGHT_BASE_URL ?? 'http://localhost:3000'

export default defineConfig({
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 2 : undefined,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  timeout: 60_000,
  expect: { timeout: 10_000 },
  use: { baseURL, trace: 'off', locale: 'it-IT' },
  globalTeardown: './tests/global-teardown.ts',
  projects: [
    { name: 'unit', testDir: './tests/unit' },
    { name: 'e2e', testDir: './tests/e2e', use: { ...devices['Desktop Chrome'] } },
  ],
  webServer: process.env.PLAYWRIGHT_BASE_URL
    ? undefined
    : { command: 'npm run dev', url: baseURL, reuseExistingServer: true, timeout: 180_000 },
})
