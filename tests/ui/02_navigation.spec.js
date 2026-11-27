// =====================================================================
// SUITE: NAVIGATION & ALERTS
//   TC_UI_04  Top-menu navigation works for every menu link (data-driven)
//   TC_UI_05  "Cancel Selected" confirm() popup is shown and dismissed
// =====================================================================
import { test, expect } from '../../fixtures/baseTest.js';
import * as allure from 'allure-js-commons';
import navData from '../../testdata/ui/navigationData.json';

test.describe('Navigation & Alerts', () => {
  test.beforeEach(async () => {
    await allure.epic('Adactin Hotel App - UI');
    await allure.feature('Navigation');
  });

  test('TC_UI_04 - Top menu navigates to every page', { tag: ['@ui', '@smoke', '@navigation'] }, async ({ page, loggedIn }) => {
    await allure.story('Menu navigation');
    await allure.severity('normal');

    // loggedIn fixture = already logged in and on Search Hotel page
    for (const item of navData.menus) {
      await test.step(`Open "${item.menu}" from the top menu`, async () => {
        await loggedIn.navigateViaMenu(item.menu);
        await expect(page).toHaveURL(new RegExp(item.urlPart));
        await expect(loggedIn.menuLogout.first()).toBeVisible(); // still logged in
      });
    }
  });

  test('TC_UI_05 - Handle confirm popup on Booked Itinerary (dismiss)', { tag: ['@ui', '@alert'] }, async ({ page, loggedIn, itineraryPage }) => {
    await allure.story('Alert / popup handling');
    await allure.severity('normal');

    await test.step('Open Booked Itinerary (slow page - explicit wait)', async () => {
      await loggedIn.navigateViaMenu('Booked Itinerary');
      await itineraryPage.waitForLoaded();
    });

    const dialog = await test.step('Click "Cancel Selected" and DISMISS the confirm popup', async () => {
      return itineraryPage.clickCancelSelectedAndDismiss();
    });

    await test.step('Verify popup type/message and that nothing changed', async () => {
      expect(dialog.type).toBe('confirm');
      expect(dialog.message).toContain(navData.cancelConfirmMessage);
      await expect(page).toHaveURL(/BookedItinerary\.php/);
      await expect(itineraryPage.cancelSelectedButton).toBeVisible();
    });
  });
});
