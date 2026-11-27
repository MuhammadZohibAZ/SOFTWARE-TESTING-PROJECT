// =====================================================================
// SELECT HOTEL PAGE  (SelectHotel.php) - search results
// =====================================================================
import BasePage from './BasePage.js';

class SelectHotelPage extends BasePage {
  constructor(page, logger) {
    super(page, logger);

    // ---------- Locators (row 0 = first result) ----------
    this.firstRadio = page.locator('#radiobutton_0');
    this.firstHotelName = page.locator('#hotel_name_0');
    this.firstLocation = page.locator('#location_0');
    this.firstRoomType = page.locator('#room_type_0');
    this.firstNoOfDays = page.locator('#no_days_0');
    this.allResultRadios = page.locator('input[id^="radiobutton_"]');
    this.continueButton = page.locator('#continue');
    this.radioError = page.locator('#radiobutton_span');
  }

  // ---------- Actions ----------
  async getResultCount() {
    return this.allResultRadios.count();
  }

  async selectFirstHotel() {
    this.log.step('Select first hotel in results');
    await this.firstRadio.check();
  }

  async clickContinue() {
    await this.click(this.continueButton, 'Continue button');
    await this.page.waitForLoadState('domcontentloaded');
  }

  async selectFirstAndContinue() {
    await this.selectFirstHotel();
    await this.clickContinue();
  }
}

export default SelectHotelPage;
