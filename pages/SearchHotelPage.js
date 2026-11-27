// =====================================================================
// SEARCH HOTEL PAGE  (SearchHotel.php) - first page after login
// =====================================================================
import BasePage from './BasePage.js';

class SearchHotelPage extends BasePage {
  constructor(page, logger) {
    super(page, logger);

    // ---------- Locators ----------
    this.greeting = page.locator('#username_show'); // "Hello <user>!"
    this.location = page.locator('#location');
    this.hotels = page.locator('#hotels');
    this.roomType = page.locator('#room_type');
    this.roomCount = page.locator('#room_nos');
    this.checkIn = page.locator('#datepick_in');
    this.checkOut = page.locator('#datepick_out');
    this.adults = page.locator('#adult_room');
    this.children = page.locator('#child_room');
    this.searchButton = page.locator('#Submit');

    // Validation messages
    this.locationError = page.locator('#location_span');
    this.checkInError = page.locator('#checkin_span');
    this.checkOutError = page.locator('#checkout_span');
  }

  // ---------- Actions ----------
  async fillSearchForm(data) {
    if (data.location) await this.select(this.location, data.location, 'Location');
    if (data.hotel) await this.select(this.hotels, data.hotel, 'Hotels');
    if (data.roomType) await this.select(this.roomType, data.roomType, 'Room Type');
    if (data.numberOfRooms) await this.select(this.roomCount, data.numberOfRooms, 'Number of Rooms');
    if (data.checkInDate) await this.type(this.checkIn, data.checkInDate, 'Check In Date');
    if (data.checkOutDate) await this.type(this.checkOut, data.checkOutDate, 'Check Out Date');
    if (data.adultsPerRoom) await this.select(this.adults, data.adultsPerRoom, 'Adults per Room');
    if (data.childrenPerRoom) await this.select(this.children, data.childrenPerRoom, 'Children per Room');
  }

  async clickSearch() {
    await this.click(this.searchButton, 'Search button');
    await this.page.waitForLoadState('domcontentloaded');
  }

  // Fill + submit in one call
  async searchHotel(data) {
    await this.fillSearchForm(data);
    await this.clickSearch();
  }
}

export default SearchHotelPage;
