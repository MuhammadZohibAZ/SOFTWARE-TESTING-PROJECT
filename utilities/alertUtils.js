// =====================================================================
// ALERT / POPUP UTILITY
// Browser dialogs (alert, confirm, prompt, beforeunload) are handled
// with page.once('dialog').  The listener MUST be registered BEFORE
// the action that opens the dialog, otherwise Playwright auto-dismisses it.
//
// Usage:
//   const msg = await handleDialog(page, 'dismiss', () => button.click());
// =====================================================================

/**
 * @param page       Playwright page
 * @param action     'accept' | 'dismiss'
 * @param trigger    async function that opens the dialog (e.g. a click)
 * @param promptText optional text to type into a prompt() dialog
 * @returns {Promise<{type: string, message: string}>}
 */
export async function handleDialog(page, action, trigger, promptText) {
  const dialogPromise = new Promise((resolve) => {
    page.once('dialog', async (dialog) => {
      const info = { type: dialog.type(), message: dialog.message() };
      if (action === 'accept') await dialog.accept(promptText);
      else await dialog.dismiss();
      resolve(info);
    });
  });

  await trigger(); // perform the click that opens the dialog
  return dialogPromise; // wait until the dialog was handled
}

/**
 * Handles a NEW TAB / WINDOW popup (e.g. a link with target="_blank").
 * Returns the new Page object so the test can work with it.
 */
export async function handlePopupWindow(page, trigger) {
  const [popup] = await Promise.all([page.waitForEvent('popup'), trigger()]);
  await popup.waitForLoadState('domcontentloaded');
  return popup;
}
