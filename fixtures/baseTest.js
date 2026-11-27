// =====================================================================
// BASE TEST  (custom Playwright fixtures + per-test hooks)
//
// Every spec file imports { test, expect } from HERE instead of from
// '@playwright/test'.  That gives each test:
//   - a `logger`        -> its own Logger (attached to the report)
//   - page objects      -> loginPage, searchPage, ... ready to use
//   - `bookingApi`      -> API client built on the `request` fixture
//   - `loggedIn`        -> a page that is already logged in (setup)
//   - an AUTO fixture that works like beforeEach + afterEach for ALL
//     tests: logs start/end/status/duration and attaches the log
//     to the Allure report
//   - a `page` override that saves a screenshot when a test fails
//
// Why fixtures instead of a top-level test.beforeEach in this file?
// Hooks written in a shared module only register in the FIRST spec
// file that imports it (Node caches modules).  Auto fixtures run for
// EVERY test, in every file - so this is the reliable, industry way.
// =====================================================================
import { test as base, expect } from '@playwright/test';
import Logger from '../utilities/logger.js';
import { captureOnFailure } from '../utilities/screenshotUtils.js';
import LoginPage from '../pages/LoginPage.js';
import SearchHotelPage from '../pages/SearchHotelPage.js';
import SelectHotelPage from '../pages/SelectHotelPage.js';
import BookHotelPage from '../pages/BookHotelPage.js';
import BookingConfirmationPage from '../pages/BookingConfirmationPage.js';
import BookedItineraryPage from '../pages/BookedItineraryPage.js';
import LogoutPage from '../pages/LogoutPage.js';
import BookingApi from '../api/BookingApi.js';
import loginData from '../testdata/ui/loginData.json';

export const test = base.extend({
  // ---------- Logger: one per test ----------
  logger: async ({}, use, testInfo) => {
    const logger = new Logger(testInfo.title);
    await use(logger);
  },

  // ---------- AUTO fixture = global beforeEach / afterEach ----------
  testHooks: [
    async ({ logger }, use, testInfo) => {
      // ===== beforeEach part =====
      logger.info(`START  | project: ${testInfo.project.name} | file: ${testInfo.file.split(/[\\/]/).pop()}`);
      const started = Date.now();

      await use(); // <---- the test runs here

      // ===== afterEach part =====
      // (failure screenshot is taken in the `page` fixture below,
      //  because the browser page is already closed at this point)
      const level = testInfo.status === testInfo.expectedStatus ? 'info' : 'error';
      logger[level](`END    | status: ${testInfo.status.toUpperCase()} | duration: ${Date.now() - started} ms`);
      if (testInfo.error) logger.error(testInfo.error.message?.split('\n')[0] ?? 'unknown error');

      // Attach the full log of this test to the Allure report
      await testInfo.attach('Execution Log', { body: logger.text(), contentType: 'text/plain' });
    },
    { auto: true },
  ],

  // ---------- Page override: screenshot on failure ----------
  // Runs its "after" part while the page is still open.
  // Only UI tests ask for `page`, so API tests never open a browser.
  page: async ({ page, logger }, use, testInfo) => {
    await use(page);
    const file = await captureOnFailure(page, testInfo);
    if (file) logger.error(`Failure screenshot saved: ${file}`);
  },

  // ---------- Page Objects ----------
  loginPage: async ({ page, logger }, use) => use(new LoginPage(page, logger)),
  searchPage: async ({ page, logger }, use) => use(new SearchHotelPage(page, logger)),
  selectPage: async ({ page, logger }, use) => use(new SelectHotelPage(page, logger)),
  bookPage: async ({ page, logger }, use) => use(new BookHotelPage(page, logger)),
  confirmPage: async ({ page, logger }, use) => use(new BookingConfirmationPage(page, logger)),
  itineraryPage: async ({ page, logger }, use) => use(new BookedItineraryPage(page, logger)),
  logoutPage: async ({ page, logger }, use) => use(new LogoutPage(page, logger)),

  // ---------- Setup fixture: an already logged-in session ----------
  loggedIn: async ({ loginPage, searchPage }, use) => {
    const user = loginData.validUsers[0];
    await loginPage.open();
    await loginPage.login(user.username, user.password);
    await expect(searchPage.greeting).toHaveValue(`Hello ${user.username}!`);
    await use(searchPage);
  },

  // ---------- API client ----------
  bookingApi: async ({ request, logger }, use) => use(new BookingApi(request, logger)),
});

export { expect };
