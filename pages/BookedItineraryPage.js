// =====================================================================
// BOOKED ITINERARY PAGE  (BookedItinerary.php)
// Lists every booking of the user. The shared demo account has MANY
// bookings so this page can take 30+ seconds to load.
// =====================================================================
import BasePage from './BasePage.js';

class BookedItineraryPage extends BasePage {
  constructor(page, logger) {
    super(page, logger);

    // ---------- Locators ----------
    this.goButton = page.locator('#search_hotel_id');
    this.cancelSelectedButton = page.locator('input[name="cancelall"]');
  }

  async open() {
    await this.navigate('/BookedItinerary.php');
    await this.waitForLoaded();
  }

  // Explicit wait - the page is ready when the "Cancel Selected" button is visible
  async waitForLoaded() {
    await this.waitForElement(this.cancelSelectedButton, 120_000);
  }

  orderRow(orderNumber) {
    return this.page.locator(`input[value="${orderNumber}"]`);
  }

  // Opens a JavaScript confirm() popup and DISMISSES it (nothing is cancelled)
  async clickCancelSelectedAndDismiss() {
    return this.dismissAlert(() => this.cancelSelectedButton.click());
  }
}

export default BookedItineraryPage;
