// =====================================================================
// GLOBAL SETUP  (runs ONCE before ANY test, in its own process)
// - cleans old results so the report shows only this run
// - creates the output folders used by utilities
// - writes Allure "categories" (groups failures by type in the report)
// =====================================================================
import fs from 'fs';
import path from 'path';
import ENV from '../config/env.config.js';

export default async function globalSetup() {
  const root = process.cwd();

  // 1. Fresh output folders for this run
  for (const dir of ['allure-results', 'screenshots', 'logs']) {
    fs.rmSync(path.join(root, dir), { recursive: true, force: true });
    fs.mkdirSync(path.join(root, dir), { recursive: true });
  }

  // 2. Allure categories -> failures are grouped in the "Categories" tab
  const categories = [
    { name: 'Assertion failures (product defects)', matchedStatuses: ['failed'], messageRegex: '.*expect.*' },
    { name: 'Timeouts (slow site / network)', matchedStatuses: ['failed', 'broken'], messageRegex: '.*[Tt]imeout.*' },
    { name: 'Broken tests (script errors)', matchedStatuses: ['broken'] },
  ];
  fs.writeFileSync(path.join(root, 'allure-results', 'categories.json'), JSON.stringify(categories, null, 2));

  // 3. Log the start of the run
  const line = `[${new Date().toISOString()}] [GLOBAL] ===== Test run started | UI: ${ENV.baseUrl} | API: ${ENV.apiBaseUrl} | CI: ${ENV.isCI} =====\n`;
  fs.appendFileSync(path.join(root, 'logs', 'execution.log'), line);
  console.log(line.trim());
}
