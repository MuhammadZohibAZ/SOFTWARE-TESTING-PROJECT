// =====================================================================
// WAIT UTILITY
//
// IMPLICIT WAIT  -> Playwright has no Selenium-style implicitlyWait().
//   Instead EVERY action (click, fill, selectOption ...) auto-waits for
//   the element to be attached, visible, stable, enabled.  The maximum
//   time is the global `actionTimeout` in playwright.config.js.
//   That global setting is our "implicit wait".
//
// EXPLICIT WAIT  -> we wait for ONE specific condition, with its own
//   timeout.  The helpers below are the explicit waits of the framework.
// =====================================================================
import { expect } from '@playwright/test';

const DEFAULT = 30_000;

// Wait until an element is visible on the page
export async function waitForVisible(locator, timeout = DEFAULT) {
  await locator.waitFor({ state: 'visible', timeout });
  return locator;
}

// Wait until an element is removed / hidden
export async function waitForHidden(locator, timeout = DEFAULT) {
  await locator.waitFor({ state: 'hidden', timeout });
}

// Wait until the browser URL matches a string / glob / RegExp
export async function waitForUrl(page, urlPattern, timeout = 90_000) {
  await page.waitForURL(urlPattern, { timeout, waitUntil: 'domcontentloaded' });
}

// Wait for a page load state: 'load' | 'domcontentloaded' | 'networkidle'
export async function waitForPageLoad(page, state = 'domcontentloaded', timeout = 90_000) {
  await page.waitForLoadState(state, { timeout });
}

// Wait until an element contains some text
export async function waitForText(locator, text, timeout = DEFAULT) {
  await locator.filter({ hasText: text }).first().waitFor({ state: 'visible', timeout });
}

// Wait until an <input> has a non-empty value (e.g. Order No. box)
export async function waitForInputValue(locator, timeout = DEFAULT) {
  await expect(locator).not.toHaveValue('', { timeout });
  return locator.inputValue();
}

// Hard wait - ONLY for demos/debugging, never for synchronisation
export async function hardWait(page, ms) {
  await page.waitForTimeout(ms);
}
