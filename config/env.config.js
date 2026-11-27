// =====================================================================
// CONFIGURATION UTILITY
// One single place for every environment setting.
// Values can be overridden from the command line / Jenkins / Docker
// using environment variables, e.g.  HEADLESS=false npx playwright test
// =====================================================================

const ENV = {
  // ---- UI application under test ----
  baseUrl: process.env.BASE_URL || 'https://adactinhotelapp.com/',

  // ---- API under test (Adactin has no public REST API, so we use
  //      Restful-Booker, a public hotel-booking REST API) ----
  apiBaseUrl: process.env.API_BASE_URL || 'https://restful-booker.herokuapp.com',

  // ---- Browser behaviour ----
  headless: process.env.HEADLESS !== 'false', // default: headless
  slowMo: Number(process.env.SLOW_MO || 0), // ms delay between actions (for demos)

  // ---- Timeouts (ms) ----
  testTimeout: 180_000, // max time for one whole test (Adactin is slow)
  actionTimeout: 30_000, // "implicit wait" for every click/fill/select
  navigationTimeout: 90_000, // max time for page.goto / waitForURL
  expectTimeout: 30_000, // max time an expect() keeps retrying

  // ---- Execution ----
  isCI: !!process.env.CI,
  workers: Number(process.env.WORKERS || 2),
};

export default ENV;
