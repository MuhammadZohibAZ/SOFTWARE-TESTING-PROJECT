// =====================================================================
// SCREENSHOT UTILITY
// - takeScreenshot(): saves a PNG in /screenshots AND attaches it to
//   the Allure report (so it is visible in the report and archived by Jenkins)
// - captureOnFailure(): used by the afterEach hook - only shoots when
//   the test did not end with the expected status
// =====================================================================
import fs from 'fs';
import path from 'path';
import { test } from '@playwright/test';

const SHOT_DIR = path.join(process.cwd(), 'screenshots');

// Make a safe file name out of any test title
function safeName(text) {
  return text.replace(/[^a-z0-9_-]+/gi, '_').replace(/_+/g, '_').slice(0, 80);
}

export async function takeScreenshot(page, name, fullPage = true) {
  fs.mkdirSync(SHOT_DIR, { recursive: true });
  const filePath = path.join(SHOT_DIR, `${safeName(name)}_${Date.now()}.png`);
  const body = await page.screenshot({ path: filePath, fullPage });

  // Attach to the report only if we are inside a running test
  try {
    await test.info().attach(name, { body, contentType: 'image/png' });
  } catch {
    /* called outside a test (e.g. beforeAll) -> file is still saved */
  }
  return filePath;
}

export async function captureOnFailure(page, testInfo) {
  if (!page || testInfo.status === testInfo.expectedStatus) return null;

  fs.mkdirSync(SHOT_DIR, { recursive: true });
  const filePath = path.join(SHOT_DIR, `FAILED_${safeName(testInfo.title)}_${Date.now()}.png`);
  try {
    const body = await page.screenshot({ path: filePath, fullPage: true });
    await testInfo.attach('Failure Screenshot', { body, contentType: 'image/png' });
    return filePath;
  } catch {
    return null; // page may already be closed
  }
}
