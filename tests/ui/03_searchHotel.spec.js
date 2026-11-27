// =====================================================================
// SUITE: SEARCH HOTEL
//   TC_UI_06  Search without Location shows validation error
//   TC_UI_07  Check-Out date before Check-In date shows validation errors
//   TC_UI_08  Valid search shows matching hotel results
// =====================================================================
import { test, expect } from '../../fixtures/baseTest.js';
import * as allure from 'allure-js-commons';
import searchData from '../../testdata/ui/searchData.json';

test.describe('Search Hotel Module', () => {
  test.beforeEach(async () => {
    await allure.epic('Adactin Hotel App - UI');
    await allure.feature('Search Hotel');
  });

  test('TC_UI_06 - Search without selecting Location', { tag: ['@ui', '@negative'] }, async ({ page, loggedIn }) => {
    await allure.story('Mandatory field validation');
    await allure.severity('critical');

    await loggedIn.clickSearch();

    await expect(loggedIn.locationError).toHaveText(searchData.missingLocation.expectedError);
    await expect(page).toHaveURL(/SearchHotel\.php/);
  });

  test('TC_UI_07 - Check-Out date before Check-In date', { tag: ['@ui', '@negative'] }, async ({ page, loggedIn }) => {
    await allure.story('Date validation');
    await allure.severity('critical');
    const d = searchData.invalidDates;
    await allure.parameter('checkIn', d.checkInDate);
    await allure.parameter('checkOut', d.checkOutDate);

    await loggedIn.searchHotel(d);

    await expect(loggedIn.checkInError).toHaveText(d.expectedCheckInError);
    await expect(loggedIn.checkOutError).toHaveText(d.expectedCheckOutError);
    await expect(page).toHaveURL(/SearchHotel\.php/);
  });

  test('TC_UI_08 - Valid search returns matching hotels', { tag: ['@ui', '@smoke'] }, async ({ page, loggedIn, selectPage }) => {
    await allure.story('Search results');
    await allure.severity('critical');
    const s = searchData.validSearch;

    await loggedIn.searchHotel(s);

    await test.step('Verify results page and first result details', async () => {
      await expect(page).toHaveURL(/SelectHotel\.php/);
      expect(await selectPage.getResultCount()).toBeGreaterThan(0);
      await expect(selectPage.firstHotelName).toHaveValue(s.hotel);
      await expect(selectPage.firstLocation).toHaveValue(s.location);
      await expect(selectPage.firstRoomType).toHaveValue(s.roomType);
      await expect(selectPage.firstNoOfDays).toHaveValue(s.expectedNoOfDays);
    });

    await selectPage.screenshot('TC_UI_08_search_results');
  });
});
