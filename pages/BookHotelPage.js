// =====================================================================
// BOOK A HOTEL PAGE  (BookHotel.php) - guest + payment details
// =====================================================================
import BasePage from './BasePage.js';

class BookHotelPage extends BasePage {
  constructor(page, logger) {
    super(page, logger);

    // ---------- Locators ----------
    this.firstName = page.locator('#first_name');
    this.lastName = page.locator('#last_name');
    this.address = page.locator('#address');
    this.cardNumber = page.locator('#cc_num');
    this.cardType = page.locator('#cc_type');
    this.expiryMonth = page.locator('#cc_exp_month');
    this.expiryYear = page.locator('#cc_exp_year');
    this.cvv = page.locator('#cc_cvv');
    this.bookNowButton = page.locator('#book_now');

    // Validation messages
    this.firstNameError = page.locator('#first_name_span');
    this.lastNameError = page.locator('#last_name_span');
    this.addressError = page.locator('#address_span');
    this.cardNumberError = page.locator('#cc_num_span');
  }

  // ---------- Actions ----------
  async enterGuestDetails(firstName, lastName, address) {
    if (firstName) await this.type(this.firstName, firstName, 'First Name');
    if (lastName) await this.type(this.lastName, lastName, 'Last Name');
    if (address) await this.type(this.address, address, 'Address');
  }

  async enterPaymentDetails(card) {
    // card number is masked in the log
    this.log.step(`Type into Card Number: "${String(card.cardNumber).replace(/\d(?=\d{4})/g, '*')}"`);
    await this.cardNumber.fill(String(card.cardNumber));
    await this.select(this.cardType, card.cardType, 'Card Type');
    await this.select(this.expiryMonth, card.expiryMonth, 'Expiry Month');
    await this.select(this.expiryYear, card.expiryYear, 'Expiry Year');
    this.log.step('Type into CVV: "***"');
    await this.cvv.fill(String(card.cvv));
  }

  async clickBookNow() {
    await this.click(this.bookNowButton, 'Book Now button');
  }

  // Complete booking form in one call
  async bookHotel(guest, card) {
    await this.enterGuestDetails(guest.firstName, guest.lastName, guest.address);
    await this.enterPaymentDetails(card);
    await this.clickBookNow();
  }
}

export default BookHotelPage;
