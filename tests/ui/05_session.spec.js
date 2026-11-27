// =====================================================================
// SUITE: SESSION (Logout & Security)
//   TC_UI_12  Logout ends the session and shows success message
//   TC_UI_13  Protected page cannot be opened without login
//
// This suite shows MANUAL browser setup & closure with hooks:
//   beforeAll  -> create a browser context + page ourselves
//   beforeEach -> clear cookies so every test starts logged-out
//   afterEach  -> screenshot on failure
//   afterAll   -> close the context (browser cleanup)
// =====================================================================
import { test, expect } from '../../fixtures/baseTest.js';
import * as allure from 'allure-js-commons';
import LoginPage from '../../pages/LoginPage.js';
import SearchHotelPage from '../../pages/SearchHotelPage.js';
import LogoutPage from '../../pages/LogoutPage.js';
import ENV from '../../config/env.config.js';
import { captureOnFailure } from '../../utilities/screenshotUtils.js';
import loginData from '../../testdata/ui/loginData.json';
import navData from '../../testdata/ui/navigationData.json';

test.describe('Session Management', () => {
  test.describe.configure({ mode: 'serial' }); // share one browser context

  let context;
  let page;

  // ---------- BROWSER SETUP ----------
  test.beforeAll(async ({ browser }) => {
    context = await browser.newContext({ baseURL: ENV.baseUrl, viewport: { width: 1366, height: 768 } });
    page = await context.newPage();
    page.setDefaultTimeout(ENV.actionTimeout); // implicit-style wait for this page
  });

  // ---------- TEST INITIALISATION ----------
  test.beforeEach(async () => {
    await allure.epic('Adactin Hotel App - UI');
    await allure.feature('Session');
    await context.clearCookies(); // start every test logged-out
  });

  // ---------- SCREENSHOT ON FAILURE ----------
  test.afterEach(async ({ logger }, testInfo) => {
    const file = await captureOnFailure(page, testInfo);
    if (file) logger.error(`Failure screenshot saved: ${file}`);
  });

  // ---------- BROWSER CLOSURE ----------
  test.afterAll(async () => {
    await context?.close();
  });

  test('TC_UI_12 - Logout ends the session', { tag: ['@ui', '@smoke', '@logout'] }, async ({ logger }) => {
    await allure.story('Logout');
    await allure.severity('critical');
    const loginPage = new LoginPage(page, logger);
    const searchPage = new SearchHotelPage(page, logger);
    const logoutPage = new LogoutPage(page, logger);
    const user = loginData.validUsers[0];

    await loginPage.open();
    await loginPage.login(user.username, user.password);
    await expect(searchPage.greeting).toHaveValue(`Hello ${user.username}!`);

    await searchPage.logout(); // reusable logout from BasePage

    await expect(logoutPage.successMessage).toContainText(navData.logoutMessage);
    await expect(logoutPage.loginAgainLink).toBeVisible();

    // After logout, going "back" into the app must not work
    await page.goto(navData.protectedPage);
    await expect(page).toHaveTitle(navData.loginPageTitle);
  });

  test('TC_UI_13 - Protected page redirects to login when not logged in', { tag: ['@ui', '@security', '@negative'] }, async ({ logger }) => {
    await allure.story('Unauthorised access');
    await allure.severity('critical');
    const loginPage = new LoginPage(page, logger);

    await page.goto(navData.protectedPage);

    await expect(page).toHaveTitle(navData.loginPageTitle);
    await expect(page).not.toHaveURL(/SearchHotel\.php/);
    await expect(loginPage.loginButton).toBeVisible();
    await expect(loginPage.menuLogout).toHaveCount(0);
  });
});
