// =====================================================================
// SUITE: LOGIN  (data-driven from testdata/ui/loginData.json)
//   TC_UI_01  Login with valid user                       (1 data set)
//   TC_UI_02  Login with expired / unregistered user      (data set 1)
//   TC_UI_03  Login with valid user but wrong password    (data set 2)
// One test is generated for EVERY object in the JSON arrays.
// =====================================================================
import { test, expect } from '../../fixtures/baseTest.js';
import * as allure from 'allure-js-commons';
import loginData from '../../testdata/ui/loginData.json';

test.describe('Login Module', () => {
  // ---------- HOOKS ----------
  test.beforeAll(async () => {
    console.log(`[Login Suite] starting - ${loginData.validUsers.length + loginData.invalidUsers.length} data sets loaded from JSON`);
  });

  test.beforeEach(async ({ loginPage }) => {
    await allure.epic('Adactin Hotel App - UI');
    await allure.feature('Login');
    await loginPage.open(); // every test starts on the login page
  });

  test.afterAll(async () => {
    console.log('[Login Suite] finished');
  });

  // ---------- POSITIVE (data-driven) ----------
  for (const user of loginData.validUsers) {
    test(`${user.id} - Login with valid user "${user.username}"`, { tag: ['@smoke', '@ui', '@login'] }, async ({ page, loginPage, searchPage }) => {
      await allure.story('Valid login');
      await allure.severity('blocker');
      await allure.parameter('username', user.username);

      await test.step('Enter valid credentials and click Login', async () => {
        await loginPage.login(user.username, user.password);
      });

      await test.step('Verify user lands on Search Hotel page', async () => {
        await expect(page).toHaveTitle(user.expectedTitle);
        await expect(page).toHaveURL(/SearchHotel\.php/);
        await expect(searchPage.welcomeMenu.first()).toContainText(user.expectedMsg);
        await expect(searchPage.greeting).toHaveValue(`Hello ${user.username}!`);
      });

      await searchPage.screenshot(`${user.id}_logged_in`);
    });
  }

  // ---------- NEGATIVE (data-driven) ----------
  for (const user of loginData.invalidUsers) {
    test(`${user.id} - Login rejected: ${user.scenario}`, { tag: ['@ui', '@login', '@negative'] }, async ({ page, loginPage }) => {
      await allure.story('Invalid login');
      await allure.severity('critical');
      await allure.parameter('username', user.username);
      await allure.parameter('scenario', user.scenario);

      await loginPage.login(user.username, user.password);

      await test.step('Verify error message and user stays on login page', async () => {
        await expect(loginPage.authError).toContainText(user.expectedError);
        await expect(page).not.toHaveURL(/SearchHotel\.php/);
        await expect(loginPage.loginButton).toBeVisible();
      });
    });
  }
});
