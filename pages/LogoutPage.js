// =====================================================================
// LOGOUT PAGE  (Logout.php)
// =====================================================================
import BasePage from './BasePage.js';

class LogoutPage extends BasePage {
  constructor(page, logger) {
    super(page, logger);

    this.successMessage = page.locator('td.reg_success');
    this.loginAgainLink = page.getByRole('link', { name: 'Click here to login again' });
  }

  async clickLoginAgain() {
    await this.click(this.loginAgainLink, 'Login again link');
  }
}

export default LogoutPage;
