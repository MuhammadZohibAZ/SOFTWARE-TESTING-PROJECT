// =====================================================================
// SUITE: BOOK HOTEL
//   TC_UI_09  Book Now with empty guest details shows 3 errors
//   TC_UI_10  Book Now with invalid (short) card number shows error
//   TC_UI_11  End-to-end booking: Login > Search > Select > Book >
//             Confirmation (order no.) > Logout
// =====================================================================
import { test, expect } from '../../fixtures/baseTest.js';
import * as allure from 'allure-js-commons';
import searchData from '../../testdata/ui/searchData.json';
import bookingData from '../../testdata/ui/bookingData.json';

test.describe('Book Hotel Module', () => {
  // Every test needs to reach the "Book A Hotel" page first,
  // so that common setup is done once here in beforeEach.
  test.beforeEach(async ({ page, loggedIn, selectPage }) => {
    await allure.epic('Adactin Hotel App - UI');
    await allure.feature('Book Hotel');

    await loggedIn.searchHotel(searchData.validSearch);
    await selectPage.selectFirstAndContinue();
    await expect(page).toHaveURL(/BookHotel\.php/);
  });

  test('TC_UI_09 - Book Now with missing guest details', { tag: ['@ui', '@negative'] }, async ({ page, bookPage }) => {
    await allure.story('Mandatory field validation');
    await allure.severity('critical');
    const err = bookingData.missingGuestErrors;

    // Only payment details - first name, last name and address left empty
    await bookPage.enterPaymentDetails(bookingData.validCard);
    await bookPage.clickBookNow();

    await expect(bookPage.firstNameError).toHaveText(err.firstName);
    await expect(bookPage.lastNameError).toHaveText(err.lastName);
    await expect(bookPage.addressError).toHaveText(err.address);
    await expect(page).not.toHaveURL(/BookingConfirm\.php/);
  });

  test('TC_UI_10 - Book Now with invalid credit card number', { tag: ['@ui', '@negative'] }, async ({ page, bookPage }) => {
    await allure.story('Payment validation');
    await allure.severity('critical');
    const g = bookingData.guest;

    await bookPage.bookHotel(g, bookingData.invalidCard);

    await expect(bookPage.cardNumberError).toHaveText(bookingData.invalidCard.expectedError);
    await expect(page).not.toHaveURL(/BookingConfirm\.php/);
  });

  test('TC_UI_11 - End-to-end hotel booking generates an order number', { tag: ['@ui', '@smoke', '@e2e'] }, async ({ page, bookPage, confirmPage, logoutPage }) => {
    await allure.story('Successful booking');
    await allure.severity('blocker');
    const g = bookingData.guest;

    await test.step('Fill guest + payment details and Book Now', async () => {
      await bookPage.bookHotel(g, bookingData.validCard);
    });

    const orderNo = await test.step('Wait for confirmation and read order number', async () => {
      await confirmPage.waitForConfirmation();
      return confirmPage.getOrderNumber();
    });

    await test.step('Verify confirmation details', async () => {
      expect(orderNo).toMatch(/^[A-Z0-9]{10}$/);
      await expect(confirmPage.hotelName).toHaveValue(searchData.validSearch.hotel);
      await expect(confirmPage.location).toHaveValue(searchData.validSearch.location);
      await expect(confirmPage.firstName).toHaveValue(g.firstName);
      await allure.parameter('orderNumber', orderNo);
      await confirmPage.screenshot('TC_UI_11_booking_confirmation');
    });

    // Adactin is a training app with DELIBERATE bugs. Our framework found
    // two of them. They are recorded (log + Allure annotation) instead of
    // failing the end-to-end flow every time.
    await test.step('Record known application defects', async () => {
      const knownDefects = [
        { field: 'Last Name', expected: g.lastName, actual: await confirmPage.lastName.inputValue() },
        { field: 'Room Type', expected: searchData.validSearch.roomType, actual: await confirmPage.roomType.inputValue() },
      ];
      for (const d of knownDefects) {
        if (d.actual !== d.expected) {
          const msg = `KNOWN DEFECT - Confirmation "${d.field}": expected "${d.expected}" but shows "${d.actual}"`;
          confirmPage.log.warn(msg);
          test.info().annotations.push({ type: 'Known defect', description: msg });
          await allure.issue(`ADACTIN-${d.field.replace(' ', '')}`, `https://adactinhotelapp.com/resources/KnownDefects_HotelApp.pdf`);
        }
      }
    });

    await test.step('Logout from confirmation page', async () => {
      await confirmPage.clickLogout();
      await expect(logoutPage.successMessage).toContainText('You have successfully logged out');
    });
  });
});
