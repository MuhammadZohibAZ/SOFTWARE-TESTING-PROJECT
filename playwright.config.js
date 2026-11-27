// =====================================================================
// PLAYWRIGHT CONFIGURATION
// Controls: where tests live, timeouts, browsers, reporters,
// screenshots/videos/traces and the two projects (ui + api).
// =====================================================================
import { defineConfig, devices } from '@playwright/test';
import ENV from './config/env.config.js';

export default defineConfig({
  testDir: './tests',

  // Global setup/teardown run ONCE before/after the whole test run
  globalSetup: './hooks/global-setup.js',
  globalTeardown: './hooks/global-teardown.js',

  timeout: ENV.testTimeout,
  expect: { timeout: ENV.expectTimeout },

  fullyParallel: false, // tests inside one file run in order
  workers: ENV.workers, // files can run in parallel
  retries: ENV.isCI ? 1 : 0, // retry once on CI to absorb network flakiness
  forbidOnly: ENV.isCI, // fail CI if someone left test.only

  // ---------------- REPORTERS ----------------
  // list    -> console output
  // html    -> Playwright's own HTML report (backup)
  // allure  -> main report (summary, pass/fail, screenshots, time, logs)
  reporter: [
    ['list'],
    ['html', { outputFolder: 'playwright-report', open: 'never' }],
    [
      'allure-playwright',
      {
        resultsDir: 'allure-results',
        detail: true, // show every Playwright action as a step
        suiteTitle: true,
        environmentInfo: {
          Application: ENV.baseUrl,
          API: ENV.apiBaseUrl,
          Browser: 'Chromium',
          Node: process.version,
          OS: process.platform,
          CI: String(ENV.isCI),
        },
      },
    ],
  ],

  // ---------------- SHARED SETTINGS FOR ALL TESTS ----------------
  use: {
    headless: ENV.headless,
    actionTimeout: ENV.actionTimeout, // acts like an "implicit wait"
    navigationTimeout: ENV.navigationTimeout,
    screenshot: 'only-on-failure', // auto screenshot attached to the report
    video: 'retain-on-failure',
    trace: 'retain-on-failure',
    viewport: { width: 1366, height: 768 },
    launchOptions: { slowMo: ENV.slowMo },
  },

  // ---------------- PROJECTS ----------------
  projects: [
    {
      name: 'ui',
      testDir: './tests/ui',
      use: { ...devices['Desktop Chrome'], baseURL: ENV.baseUrl, viewport: { width: 1366, height: 768 } },
    },
    {
      name: 'api',
      testDir: './tests/api',
      use: {
        baseURL: ENV.apiBaseUrl,
        extraHTTPHeaders: { Accept: 'application/json', 'Content-Type': 'application/json' },
      },
    },
  ],
});
