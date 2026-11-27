// =====================================================================
// LOGGING UTILITY
// Every test gets its own Logger (created by the base fixture).
// Each log line is:
//   1. printed to the console
//   2. appended to logs/execution.log   (archived by Jenkins)
//   3. kept in memory and attached to the Allure report after the test
// =====================================================================
import fs from 'fs';
import path from 'path';

const LOG_DIR = path.join(process.cwd(), 'logs');
const LOG_FILE = path.join(LOG_DIR, 'execution.log');

class Logger {
  constructor(testName = 'GENERAL') {
    this.testName = testName;
    this.lines = [];
    fs.mkdirSync(LOG_DIR, { recursive: true });
  }

  write(level, message) {
    const line = `[${new Date().toISOString()}] [${level}] [${this.testName}] ${message}`;
    this.lines.push(line);
    fs.appendFileSync(LOG_FILE, line + '\n');
    if (process.env.QUIET_LOGS !== 'true') console.log(line);
  }

  info(message) {
    this.write('INFO', message);
  }

  step(message) {
    this.write('STEP', message);
  }

  warn(message) {
    this.write('WARN', message);
  }

  error(message) {
    this.write('ERROR', message);
  }

  // Full log of this test as one string (used for the Allure attachment)
  text() {
    return this.lines.join('\n');
  }
}

export default Logger;
