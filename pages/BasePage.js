// =====================================================================
// BASE PAGE  (parent class of every Page Object)
// Holds the GENERALISED / MODULAR methods that every page needs:
// navigation, click, type, select, read text, waits, screenshots,
// alerts, top-menu navigation and logout.
// Child pages `extend BasePage` and inherit all of these.
// =====================================================================
import Logger from '../utilities/logger.js';
import * as wait from '../utilities/waitUtils.js';
import { takeScreenshot } from '../utilities/screenshotUtils.js';
import { handleDialog } from '../utilities/alertUtils.js';

class BasePage {
  constructor(page, logger = new Logger('PAGE')) {
    this.page = page;
    this.log = logger;

    // Top menu - visible on every page after login
    this.menuSearchHotel = page.getByRole('link', { name: 'Search Hotel' });
    this.menuBookedItinerary = page.getByRole('link', { name: 'Booked Itinerary' });
    this.menuChangePassword = page.getByRole('link', { name: 'Change Password' });
    this.menuLogout = page.getByRole('link', { name: 'Logout' });
    this.welcomeMenu = page.locator('.welcome_menu');
  }

  // ---------------- NAVIGATION ----------------
  async navigate(path = '/') {
    this.log.step(`Navigate to "${path}"`);
    await this.page.goto(path, { waitUntil: 'domcontentloaded' });
  }

  async getTitle() {
    return this.page.title();
  }

  // menuName: 'Search Hotel' | 'Booked Itinerary' | 'Change Password' | 'Logout'
  async navigateViaMenu(menuName) {
    this.log.step(`Click top menu "${menuName}"`);
    await this.page.getByRole('link', { name: menuName }).first().click();
    await wait.waitForPageLoad(this.page);
  }

  // ---------------- ELEMENT ACTIONS ----------------
  async click(locator, name = 'element') {
    this.log.step(`Click ${name}`);
    await locator.click();
  }

  async type(locator, text, name = 'field') {
    this.log.step(`Type into ${name}: "${text}"`);
    await locator.fill(String(text));
  }

  async select(locator, value, name = 'dropdown') {
    this.log.step(`Select "${value}" in ${name}`);
    await locator.selectOption(String(value));
  }

  async getText(locator) {
    return (await locator.innerText()).trim();
  }

  async isVisible(locator) {
    return locator.isVisible();
  }

  // ---------------- WAITS ----------------
  async waitForElement(locator, timeout) {
    return wait.waitForVisible(locator, timeout);
  }

  async waitForUrl(pattern, timeout) {
    this.log.info(`Waiting for URL ${pattern}`);
    await wait.waitForUrl(this.page, pattern, timeout);
  }

  // ---------------- SCREENSHOT ----------------
  async screenshot(name) {
    this.log.info(`Screenshot: ${name}`);
    return takeScreenshot(this.page, name);
  }

  // ---------------- ALERTS / POPUPS ----------------
  async acceptAlert(trigger) {
    const dialog = await handleDialog(this.page, 'accept', trigger);
    this.log.info(`Accepted ${dialog.type}: "${dialog.message}"`);
    return dialog;
  }

  async dismissAlert(trigger) {
    const dialog = await handleDialog(this.page, 'dismiss', trigger);
    this.log.info(`Dismissed ${dialog.type}: "${dialog.message}"`);
    return dialog;
  }

  // ---------------- LOGOUT (reusable from every page) ----------------
  async logout() {
    this.log.step('Logout');
    await this.menuLogout.first().click();
    await this.waitForUrl(/Logout\.php/);
  }
}

export default BasePage;
