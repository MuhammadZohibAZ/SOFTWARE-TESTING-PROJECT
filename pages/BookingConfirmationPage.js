// =====================================================================
// BOOKING CONFIRMATION PAGE  (BookingConfirm.php)
// =====================================================================
import BasePage from './BasePage.js';
import { waitForInputValue } from '../utilities/waitUtils.js';

class BookingConfirmationPage extends BasePage {
  constructor(page, logger) {
    super(page, logger);

    // ---------- Locators ----------
    this.orderNumber = page.locator('#order_no');
    this.hotelName = page.locator('#hotel_name');
    this.location = page.locator('#location');
    this.roomType = page.locator('#room_type');
    this.firstName = page.locator('#first_name');
    this.lastName = page.locator('#last_name');
    this.myItineraryButton = page.locator('#my_itinerary');
    this.logoutButton = page.locator('#logout');
  }

  // Booking is processed on the server and can take some seconds,
  // so we use an EXPLICIT wait for the confirmation URL.
  async waitForConfirmation() {
    await this.waitForUrl(/BookingConfirm\.php/, 90_000);
  }

  async getOrderNumber() {
    const order = await waitForInputValue(this.orderNumber, 60_000);
    this.log.info(`Order number generated: ${order}`);
    return order;
  }

  async clickLogout() {
    await this.click(this.logoutButton, 'Logout button');
    await this.waitForUrl(/Logout\.php/);
  }
}

export default BookingConfirmationPage;
