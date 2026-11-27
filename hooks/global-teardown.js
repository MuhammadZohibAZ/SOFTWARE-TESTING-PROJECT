// =====================================================================
// GLOBAL TEARDOWN  (runs ONCE after ALL tests have finished)
// - writes the end-of-run line in the log file
// - prints where to find the reports
// =====================================================================
import fs from 'fs';
import path from 'path';

export default async function globalTeardown() {
  const logFile = path.join(process.cwd(), 'logs', 'execution.log');
  const line = `[${new Date().toISOString()}] [GLOBAL] ===== Test run finished =====\n`;
  fs.mkdirSync(path.dirname(logFile), { recursive: true });
  fs.appendFileSync(logFile, line);

  console.log(line.trim());
  console.log('Allure results : ./allure-results   ->  npm run allure:generate && npm run allure:open');
  console.log('Logs           : ./logs/execution.log');
  console.log('Screenshots    : ./screenshots (failures + steps)');
}
