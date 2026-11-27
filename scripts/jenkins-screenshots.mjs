// =====================================================================
// Takes the Jenkins screenshots needed for submission - automatically.
// Logs into the local Jenkins with Playwright and saves PNGs into
// docs/jenkins-screenshots/.  Also turns docker-run.log (terminal
// output of the Docker run) into docker-run.png.
//   Usage: node scripts/jenkins-screenshots.mjs
// =====================================================================
import { chromium } from '@playwright/test';
import fs from 'fs';

const BASE = process.env.JENKINS_URL || 'http://localhost:8080';
const USER = process.env.JENKINS_ADMIN_ID || 'admin';
const PASS = process.env.JENKINS_ADMIN_PASSWORD || 'admin123';
const JOB = `${BASE}/job/adactin-playwright`;
const OUT = 'docs/jenkins-screenshots';
fs.mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });

async function shot(name, url, { full = true, wait = 1500, before } = {}) {
  try {
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.waitForTimeout(wait);
    if (before) await before();
    await page.screenshot({ path: `${OUT}/${name}.png`, fullPage: full });
    console.log(`saved ${OUT}/${name}.png`);
  } catch (e) {
    console.log(`could not capture ${name}: ${e.message.split('\n')[0]}`);
  }
}

// 1. Login
await page.goto(`${BASE}/login`);
await page.locator('input[name="j_username"]').fill(USER);
await page.locator('input[name="j_password"]').fill(PASS);
await page.locator('button[name="Submit"], input[name="Submit"]').first().click();
await page.waitForLoadState('domcontentloaded');

// 2. Pages to capture
await shot('01_pipeline_stage_view', `${JOB}/`, { wait: 4000 });
await shot('02_console_output', `${JOB}/lastBuild/console`, { wait: 2000 });
await shot('03_allure_overview', `${JOB}/lastBuild/allure/`, { wait: 6000, full: false });
await shot('04_allure_suites', `${JOB}/lastBuild/allure/#suites`, {
  wait: 6000,
  full: false,
  before: async () => {
    // expand the first suite and open its first test, if present
    const node = page.locator('.tree__node').first();
    if (await node.count()) {
      await node.click().catch(() => {});
      await page.waitForTimeout(1000);
      await page.locator('.tree__leaf').first().click().catch(() => {});
      await page.waitForTimeout(2000);
    }
  },
});
await shot('05_build_summary_artifacts', `${JOB}/lastBuild/`, { wait: 2000 });
await shot('06_archived_artifacts', `${JOB}/lastBuild/artifact/`, { wait: 1500 });
await shot('07_job_configuration_triggers', `${JOB}/configure`, { wait: 4000 });

// 3. Terminal output of the docker run -> image
if (fs.existsSync(`${OUT}/docker-run.log`)) {
  const text = fs.readFileSync(`${OUT}/docker-run.log`, 'utf-8').replace(/\x1b\[[0-9;]*m/g, '');
  const esc = text.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  await page.setContent(`<body style="margin:0;background:#1e1e1e"><pre style="color:#d4d4d4;font:13px Menlo,monospace;padding:20px;white-space:pre-wrap">$ docker run --rm --ipc=host adactin-playwright\n${esc}</pre></body>`);
  await page.screenshot({ path: `${OUT}/00_docker_run_terminal.png`, fullPage: true });
  console.log(`saved ${OUT}/00_docker_run_terminal.png`);
}

await browser.close();
