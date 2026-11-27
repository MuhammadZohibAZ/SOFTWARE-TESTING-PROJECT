// =====================================================================
// LOGIN PAGE  (https://adactinhotelapp.com/)
// =====================================================================
import BasePage from './BasePage.js';

class LoginPage extends BasePage {
  constructor(page, logger) {
    super(page, logger);

    // ---------- Locators ----------
    this.username = page.locator('#username');
    this.password = page.locator('#password');
    this.loginButton = page.locator('#login');
    this.authError = page.locator('.auth_error');
    this.usernameError = page.locator('#username_span');
    this.passwordError = page.locator('#password_span');
    this.forgotPasswordLink = page.getByRole('link', { name: 'Forgot Password?' });
  }

  // ---------- Actions ----------
  async open() {
    await this.navigate('/');
  }

  async enterUsername(username) {
    await this.type(this.username, username, 'Username');
  }

  // Password is filled directly so it is NOT written into the logs
  async enterPassword(password) {
    this.log.step('Type into Password: "********"');
    await this.password.fill(password);
  }

  async clickLogin() {
    await this.click(this.loginButton, 'Login button');
    await this.page.waitForLoadState('domcontentloaded');
  }

  // Reusable "Login" method - used by almost every UI test
  async login(username, password) {
    this.log.info(`Login as "${username}"`);
    await this.enterUsername(username);
    await this.enterPassword(password);
    await this.clickLogin();
  }

  async getErrorMessage() {
    return this.getText(this.authError);
  }
}

export default LoginPage;
