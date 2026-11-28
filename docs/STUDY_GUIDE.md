# STUDY GUIDE: Playwright (JS) Automation Framework
### Everything you need to explain, run and defend this project

Read this top to bottom once. Then use **Section 12 (Viva Q&A)** and **Section 13 (Cheat sheet)** right before the evaluation.

---

## Table of contents
1. [The big picture in 60 seconds](#1-the-big-picture-in-60-seconds)
2. [Core concepts you must know](#2-core-concepts-you-must-know)
3. [Folder-by-folder walkthrough](#3-folder-by-folder-walkthrough)
4. [Page Object Model, explained with our code](#4-page-object-model-explained-with-our-code)
5. [Data-driven testing with JSON](#5-data-driven-testing-with-json)
6. [Hooks and fixtures (setup and teardown)](#6-hooks-and-fixtures-setup--teardown)
7. [Utilities: waits, screenshots, alerts, logs](#7-utilities-waits-screenshots-alerts-logs)
8. [API automation](#8-api-automation)
9. [Reporting with Allure](#9-reporting-with-allure)
10. [CI/CD: Docker and Jenkins step by step](#10-cicd-docker--jenkins-step-by-step)
11. [Demo script for the presentation](#11-demo-script-for-the-presentation)
12. [Viva questions and answers](#12-viva-questions--answers)
13. [Cheat sheet](#13-cheat-sheet)
14. [Troubleshooting](#14-troubleshooting)

---

## 1. The big picture in 60 seconds

> "I built a Playwright framework in JavaScript that tests the **Adactin Hotel** website (13 UI tests) and a **hotel booking REST API**, Restful-Booker (7 API tests). It uses the **Page Object Model**, so locators and actions live in page classes and the tests only call methods. All **test data is in JSON files**, and the login tests are generated in a loop from that JSON. **Hooks and fixtures** handle setup and teardown: they log in, open browsers, take screenshots on failure and attach logs. Everything goes to one **Allure report**. The whole suite runs inside **Docker** using the official Playwright image, and a **Jenkins pipeline** pulls from GitHub, builds the image, runs the tests and publishes the Allure report."

The flow from the course PDF (Part 03), extended:

```
JSON Test Data → Test Script → Page Object Class → Browser Interaction
                      ↑ hooks / fixtures / utilities      ↓
                      └──────────── Allure report ◄───────┘
```

---

## 2. Core concepts you must know

| Concept | One-line meaning |
|---|---|
| **Playwright** | Microsoft's end-to-end automation tool. It drives Chromium, Firefox and WebKit, auto-waits, runs tests in parallel, has a built-in test runner, and supports API testing. |
| **`@playwright/test`** | The test runner: `test()`, `expect()`, hooks, fixtures, projects, reporters. |
| **Locator** | A way to find an element, for example `page.locator('#username')` or `page.getByRole('link', {name:'Logout'})`. It is lazy: it searches again every time it is used. |
| **Auto-waiting** | Before click or fill, Playwright waits until the element is attached, visible, stable, enabled and able to receive events. |
| **Web-first assertion** | `await expect(locator).toHaveText(...)` **keeps retrying** until it passes or the timeout ends. |
| **Fixture** | Something a test asks for in `async ({ page, loginPage }) => {}`. Playwright creates it before the test and cleans it up after. |
| **Hook** | `beforeAll`, `beforeEach`, `afterEach`, `afterAll`: code that runs around tests. |
| **Project** | A named configuration in `playwright.config.js`. We have `ui` (browser) and `api` (no browser). |
| **Worker** | A separate process that runs test files in parallel. We use 2. |
| **APIRequestContext** | Playwright's HTTP client (`request` fixture) for API testing. |
| **POM** | Page Object Model: one class per page, holding that page's locators and actions. |
| **Data-driven testing** | The same test logic runs with different input data from an external file (JSON). |
| **Allure** | A reporting framework that turns raw JSON results into an interactive HTML report. |
| **Docker image / container** | An image is a packaged environment (a recipe). A container is a running instance of it. |
| **Jenkins pipeline** | Automated build steps written as code in a `Jenkinsfile`. |

---

## 3. Folder-by-folder walkthrough

```
FINAL PROJECT/
├── playwright.config.js     ← "brain" of the runner
├── config/env.config.js     ← settings (URLs, timeouts) – overridable by env vars
├── hooks/                   ← global setup / teardown (once per run)
├── fixtures/baseTest.js     ← custom fixtures + per-test hooks
├── pages/                   ← POM classes (UI)
├── api/BookingApi.js        ← API client class (POM idea for API)
├── testdata/                ← JSON data + JSON schemas
├── tests/ui, tests/api      ← test specs (logic + assertions ONLY)
├── utilities/               ← reusable helpers
├── Dockerfile / Jenkinsfile ← CI/CD
└── docs/                    ← documentation
```

### `playwright.config.js` (know every line)

```js
testDir: './tests',
globalSetup: './hooks/global-setup.js',        // runs once BEFORE everything
globalTeardown: './hooks/global-teardown.js',  // runs once AFTER everything
timeout: 180_000,           // max time per test
expect: { timeout: 30_000 },// max retry time for expect()
workers: 2,                 // parallel processes
retries: CI ? 1 : 0,        // retry once on Jenkins
reporter: [ ['list'], ['html'], ['allure-playwright', {...}] ],
use: {
  actionTimeout: 30_000,    // our "implicit wait"
  screenshot: 'only-on-failure',
  video: 'retain-on-failure',
  trace: 'retain-on-failure',
},
projects: [
  { name: 'ui',  testDir: './tests/ui',  use: { ...devices['Desktop Chrome'], baseURL: adactin } },
  { name: 'api', testDir: './tests/api', use: { baseURL: restful-booker, extraHTTPHeaders } },
]
```

- `baseURL` lets us write `page.goto('/')` instead of the full URL.
- `devices['Desktop Chrome']` is a preset for the Chromium browser, user-agent and so on.
- `extraHTTPHeaders` is sent with every API request (`Accept: application/json`).

### `config/env.config.js`
It holds every setting in one place, and environment variables can override any of them:
`HEADLESS=false SLOW_MO=500 npm run test:ui` or `BASE_URL=https://staging... npm test`.
**Why it matters:** the same code runs on a laptop, in Docker and in Jenkins without editing any file.

---

## 4. Page Object Model, explained with our code

### Without POM (bad)
```js
await page.fill('#username', 'haristester01');
await page.fill('#password', 'haristester01');
await page.click('#login');
```
This is repeated in 13 tests. If the `#login` id changes, you edit 13 files.

### With POM (our framework)
**`pages/BasePage.js`** is the parent of all pages and holds the **generic modular methods**:
```js
class BasePage {
  constructor(page, logger) { this.page = page; this.log = logger; ...menu locators }
  navigate(path)           // page.goto
  navigateViaMenu(name)    // click top menu link
  click(locator, name)     // click + log
  type(locator, text)      // fill + log
  select(locator, value)   // selectOption + log
  waitForElement / waitForUrl   // explicit waits
  screenshot(name)         // screenshot utility
  acceptAlert / dismissAlert    // alert utility
  logout()                 // reusable logout from any page
}
```

**`pages/LoginPage.js`** extends BasePage (this is **inheritance**):
```js
class LoginPage extends BasePage {
  constructor(page, logger) {
    super(page, logger);                         // run BasePage constructor
    this.username    = page.locator('#username'); // LOCATORS
    this.password    = page.locator('#password');
    this.loginButton = page.locator('#login');
    this.authError   = page.locator('.auth_error');
  }
  async open() { await this.navigate('/'); }      // ACTIONS
  async login(username, password) {
    await this.enterUsername(username);
    await this.enterPassword(password);
    await this.clickLogin();
  }
}
export default LoginPage;
```

**In the test:**
```js
await loginPage.login(user.username, user.password);
await expect(page).toHaveURL(/SearchHotel\.php/);
```

### Our 7 page classes
| Page | Adactin URL | Key methods |
|---|---|---|
| LoginPage | `/` | open, login, enterUsername, enterPassword |
| SearchHotelPage | SearchHotel.php | fillSearchForm, searchHotel, clickSearch |
| SelectHotelPage | SelectHotel.php | selectFirstHotel, clickContinue, getResultCount |
| BookHotelPage | BookHotel.php | enterGuestDetails, enterPaymentDetails, bookHotel |
| BookingConfirmationPage | BookingConfirm.php | waitForConfirmation, getOrderNumber, clickLogout |
| BookedItineraryPage | BookedItinerary.php | waitForLoaded, clickCancelSelectedAndDismiss |
| LogoutPage | Logout.php | successMessage, clickLoginAgain |

**Rule we follow:** page classes contain **no assertions**. Assertions belong in tests, because a page object only *describes and operates* the page.

### OOP concepts used (often asked)
- **Encapsulation:** locators are hidden inside the classes.
- **Inheritance:** `extends BasePage`.
- **Abstraction:** a test says `login()` without knowing the steps.
- **Reusability:** `logout()` is written once and used from any page.

---

## 5. Data-driven testing with JSON

`testdata/ui/loginData.json`:
```json
{
  "validUsers":   [ { "id": "TC_UI_01", "username": "haristester01", "password": "haristester01", ... } ],
  "invalidUsers": [
    { "id": "TC_UI_02", "scenario": "expired / unregistered user", "username": "RandomGuy9571", ... },
    { "id": "TC_UI_03", "scenario": "valid username with wrong password", ... }
  ]
}
```

`tests/ui/01_login.spec.js` creates **one test per JSON object**:
```js
import loginData from '../../testdata/ui/loginData.json';

for (const user of loginData.invalidUsers) {
  test(`${user.id} - Login rejected: ${user.scenario}`, async ({ loginPage }) => {
    await loginPage.login(user.username, user.password);
    await expect(loginPage.authError).toContainText(user.expectedError);
  });
}
```
Add a 4th object to the JSON and a 4th test appears, **without any code change**. This is the same as the `forEach` approach in the course PDF (Part 02, Step 5).

**Test names must be unique**, which is why each one includes `user.id`. Playwright refuses to run two tests with the same title.

Other data files:
| File | Used by |
|---|---|
| `testdata/ui/searchData.json` | TC_UI_06 to 08 and the Book suite |
| `testdata/ui/bookingData.json` | TC_UI_09 to 11 (guest, valid/invalid card, error texts) |
| `testdata/ui/navigationData.json` | TC_UI_04, 05, 12, 13 (menus, messages) |
| `testdata/api/apiData.json` | All API tests (endpoints, payloads, expected status, max response time) |
| `testdata/schemas/*.json` | API schema validation |

Two ways to read JSON are shown:
1. `import data from './x.json'`, which Playwright supports directly (as in the course PDF).
2. `utilities/dataReader.js` → `readJson('ui/loginData.json')`, which uses `fs.readFileSync` and `JSON.parse`.

**Why JSON?** Credentials are not hard-coded, the data is reusable, maintenance means editing one file, it scales to more users, and non-programmers can edit it.

---

## 6. Hooks and fixtures (setup and teardown)

### 6.1 The four hooks
```js
test.beforeAll(async () => { /* once, before all tests in this describe/file */ });
test.beforeEach(async () => { /* before EVERY test */ });
test.afterEach(async () => { /* after EVERY test (even failed ones) */ });
test.afterAll(async () => { /* once, after all tests */ });
```
**Order for 2 tests:** beforeAll → beforeEach → test1 → afterEach → beforeEach → test2 → afterEach → afterAll

### 6.2 Where each hook is used in our project
| File | Hook | Purpose |
|---|---|---|
| `hooks/global-setup.js` | globalSetup | Once per run: clean folders, write Allure categories, log the start |
| `hooks/global-teardown.js` | globalTeardown | Once per run: log the end |
| `01_login.spec.js` | beforeAll / beforeEach / afterAll | Log the data count; **open the login page before each test**; set Allure labels |
| `04_bookHotel.spec.js` | beforeEach | **Common setup**: log in, search and select a hotel so every test starts on the Book page |
| `05_session.spec.js` | beforeAll / afterAll | **Browser setup and closure**: `browser.newContext()` and `context.close()` |
| `05_session.spec.js` | beforeEach | `context.clearCookies()`, so every test starts logged out |
| `05_session.spec.js` | afterEach | **Screenshot on failure** |
| `01_bookingApi.spec.js` | beforeAll / afterAll | Create the **API context and token**; delete leftover data; `dispose()` |

### 6.3 Fixtures (`fixtures/baseTest.js`), the modern Playwright way
```js
export const test = base.extend({
  logger:     async ({}, use, testInfo) => use(new Logger(testInfo.title)),
  loginPage:  async ({ page, logger }, use) => use(new LoginPage(page, logger)),
  loggedIn:   async ({ loginPage, searchPage }, use) => { await loginPage.open();
                 await loginPage.login(...); await use(searchPage); },
  bookingApi: async ({ request, logger }, use) => use(new BookingApi(request, logger)),
  testHooks: [ async ({ logger }, use, testInfo) => {
      logger.info('START');          // ← like beforeEach
      await use();                   // ← the test runs here
      logger.info('END ' + testInfo.status); // ← like afterEach
      await testInfo.attach('Execution Log', ...);
  }, { auto: true } ],               // auto = runs for EVERY test without asking
});
```
- Code **before** `use()` is **setup**, and code **after** `use()` is **teardown**.
- The tests import `{ test, expect }` from `fixtures/baseTest.js`, **not** from `@playwright/test`.
- A test asks only for what it needs: `async ({ loggedIn, selectPage }) => ...`

**Why use an auto fixture instead of a `beforeEach` in a shared file?** Node caches imported modules, so a hook placed at the top of a shared file is registered only by the first spec file that imports it. An auto fixture runs for every test in every file. This is a good point to make in the viva.

**Browser setup and closure:** in normal tests the built-in `page` fixture does this for us (a new context and page for each test, closed afterwards). In `05_session.spec.js` we do it by hand in `beforeAll` and `afterAll` to demonstrate the mechanism.

---

## 7. Utilities: waits, screenshots, alerts, logs

### 7.1 Waits (`utilities/waitUtils.js`)
| Type | In Selenium | In Playwright / our framework |
|---|---|---|
| **Implicit** | `driver.manage().timeouts().implicitlyWait()` | No direct equivalent. **Auto-waiting** combined with the global `actionTimeout: 30000` and `expect.timeout` acts as the implicit wait. |
| **Explicit** | `WebDriverWait + ExpectedConditions` | `waitForVisible(locator)`, `waitForUrl(page, /BookingConfirm/)`, `waitForPageLoad`, `waitForText`, `waitForInputValue` |
| **Hard** | `Thread.sleep` | `page.waitForTimeout(ms)`. **Avoid it**; we keep it only for demos. |

Real examples:
- `BookingConfirmationPage.waitForConfirmation()` waits explicitly, up to 90 s, for the URL `BookingConfirm.php`, because booking is slow.
- `BookedItineraryPage.waitForLoaded()` waits explicitly, up to 120 s, for the "Cancel Selected" button, because the shared account has thousands of bookings.
- `getOrderNumber()` uses `waitForInputValue`, which waits until the Order No. box is no longer empty.

### 7.2 Screenshots (`utilities/screenshotUtils.js`)
- `takeScreenshot(page, name)` saves `screenshots/<name>_<time>.png` **and** attaches it to Allure.
- `captureOnFailure(page, testInfo)` acts only when `testInfo.status !== testInfo.expectedStatus` and saves `screenshots/FAILED_<test>.png`.
- On top of that, the config option `screenshot: 'only-on-failure'` makes Playwright attach a screenshot automatically.

### 7.3 Alerts and popups (`utilities/alertUtils.js`)
```js
export async function handleDialog(page, action, trigger) {
  const dialogPromise = new Promise((resolve) => {
    page.once('dialog', async (dialog) => {          // 1. listen FIRST
      const info = { type: dialog.type(), message: dialog.message() };
      action === 'accept' ? await dialog.accept() : await dialog.dismiss();
      resolve(info);
    });
  });
  await trigger();                                    // 2. then click
  return dialogPromise;
}
```
- Dialog types are `alert`, `confirm`, `prompt` and `beforeunload`.
- **Playwright auto-dismisses dialogs** when no listener exists, which is why we register the listener **before** the click.
- **TC_UI_05**: on Booked Itinerary, clicking "Cancel Selected" opens a `confirm("Are you sure want to Cancel Selected?.")`. We **dismiss** it, so nothing is cancelled, and assert the type and message.
- `handlePopupWindow()` handles **new tabs and windows** through `page.waitForEvent('popup')`.

### 7.4 Logging (`utilities/logger.js`)
Each test gets its own `Logger`. A line looks like:
```
[2026-11-27T07:40:24.469Z] [STEP] [TC_UI_11 - End-to-end ...] Click Book Now button
```
Each line goes to the console, to `logs/execution.log` (archived by Jenkins), and to the test's **"Execution Log"** attachment in Allure. Passwords and card numbers are **masked** (`********`, `************1111`).

---

## 8. API automation

### 8.1 Tools
- The **`request` fixture** is an `APIRequestContext` that Playwright creates per test.
- `playwright.request.newContext()` creates our own context (used in `beforeAll`) and must be cleaned up with `dispose()`.
- `api/BookingApi.js` is the API client class (the POM idea applied to APIs). Every method returns `{ status, headers, body, duration }`.

### 8.2 The CRUD chain (serial mode)
```
TC_API_01 POST /auth (valid)    → token
TC_API_02 POST /auth (invalid)  → "Bad credentials"
TC_API_03 POST /booking         → bookingId  ─┐ shared variable
TC_API_04 GET  /booking/:id     ←─────────────┤
TC_API_05 PUT  /booking/:id     (Cookie: token=...)
TC_API_06 PATCH /booking/:id
TC_API_07 DELETE /booking/:id   → 201, then GET → 404
```
`test.describe.configure({ mode: 'serial' })` runs the tests **in order**. If one fails, the rest are skipped, and `afterAll` deletes the booking so no test data is left behind.

### 8.3 What we validate (all four required items)
| Requirement | Code |
|---|---|
| Status code | `expect(res.status).toBe(S.ok)` |
| Response body | `expect(res.body.booking).toEqual(payload)` |
| JSON schema | `expectSchema(createResponseSchema, res.body)` uses **AJV** |
| Headers | `expect(res.headers['content-type']).toContain('application/json')` |
| Response time | `expect(res.duration).toBeLessThan(5000)` (the limit comes from JSON) |

### 8.4 PUT vs PATCH vs POST
| Method | Meaning | Restful-Booker |
|---|---|---|
| GET | Read | `/booking/:id` returns 200 |
| POST | Create | `/booking` returns 200 (it should really be 201; another API quirk) |
| PUT | Replace the **whole** resource | Needs all fields and the token |
| PATCH | Update **some** fields | Only the sent fields change |
| DELETE | Remove | Returns **201 "Created"**, which is odd but documented |

### 8.5 JSON schema in brief
```json
{ "type": "object",
  "required": ["bookingid", "booking"],
  "properties": { "bookingid": { "type": "integer" }, ... } }
```
The schema checks **structure and data types**, not the values. If the API renames `firstname` to `first_name`, the schema test catches it even though the status is still 200.

### 8.6 Authentication
`POST /auth` returns a token, which is sent as the header `Cookie: token=<token>` for PUT, PATCH and DELETE. Without it the API returns **403 Forbidden**.

---

## 9. Reporting with Allure

### How it works
1. The `allure-playwright` reporter (in the config) writes JSON files to `allure-results/` during the run.
2. `npm run allure:generate` turns them into `allure-report/index.html` (single file, configured in `allurerc.mjs`).
3. `npm run allure:open` opens the report.

### What appears in our report (all required items)
| Required | Where in Allure |
|---|---|
| Test summary | The overview: total, passed and failed counts, plus the pass-rate circle |
| Detailed pass/fail | The tree grouped by **ui** and **api**, then by suite |
| Screenshots of failures | "Failure Screenshot" and "screenshot" attachments on a failed test |
| Execution time | The duration on every test and step, and the total run time |
| Logs | The "Execution Log" attachment on every test |
| Extra | Steps (`test.step`), severity, epic, feature and story, parameters, tags, environment, categories, video and trace on failure |

### Labels we set in tests
```js
import * as allure from 'allure-js-commons';
await allure.epic('Adactin Hotel App - UI');
await allure.feature('Login');
await allure.story('Valid login');
await allure.severity('blocker');      // blocker, critical, normal, minor, trivial
await allure.parameter('username', user.username);
```

### Show a failure screenshot during the demo
Change `"expectedError"` in `loginData.json` to any wrong text, run `npm run test:ui -- -g TC_UI_02`, and generate the report. The failed test shows the screenshot, video, trace and log. **Undo the change afterwards.**

Note: the local report uses **Allure 3** (the `allure` npm package), which needs no Java. Jenkins uses the **Allure Jenkins Plugin** (Allure 2, on the Java that Jenkins already has). Both read the same `allure-results`.

---

## 10. CI/CD: Docker and Jenkins step by step

### 10.1 Install Docker Desktop (Mac)
1. Download Docker Desktop for Mac (Apple chip or Intel) from docker.com and install it.
2. Open it and wait for "Docker Desktop is running".
3. Check with `docker --version`.

### 10.2 Run the framework in Docker
```bash
cd "FINAL PROJECT"
docker build -t adactin-playwright .
docker run --rm --ipc=host adactin-playwright
```
**Explain the Dockerfile:**
```dockerfile
FROM mcr.microsoft.com/playwright:v1.65.1-noble  # Node + browsers + Linux libs
WORKDIR /app
ENV CI=true HEADLESS=true QUIET_LOGS=true
COPY package.json package-lock.json ./
RUN npm ci                                       # clean install from lock file
COPY . .
CMD ["npx", "playwright", "test"]
```
- The **image version must match** `@playwright/test` (1.65.1). Otherwise the browsers do not match the library.
- Package files are copied first so that **Docker layer caching** skips `npm ci` when only the tests changed.
- `npm ci` (not `npm install`) installs exactly what is in `package-lock.json`. It is reproducible.
- `--ipc=host` is recommended for Chromium, which otherwise can crash from lack of shared memory.
- `.dockerignore` keeps `node_modules` and old reports out of the image.

### 10.3 Push the code to GitHub
```bash
cd "FINAL PROJECT"
git init
git add .
git commit -m "Playwright automation framework"
git branch -M main
git remote add origin https://github.com/<your-username>/adactin-playwright-framework.git
git push -u origin main
```
(Create the empty repo on github.com first. A **public** repo is easiest, because Jenkins then needs no credentials.)

### 10.4 Start Jenkins (configured automatically, no browser clicks)
```bash
export REPO_URL="https://github.com/MuhammadZohibAZ/SOFTWARE-TESTING-PROJECT.git"
npm run jenkins:up
```
Our `ci/jenkins` image is **Jenkins Configuration as Code (JCasC)**. Be ready to explain it:
| File | What it does |
|---|---|
| `ci/jenkins/Dockerfile` | Jenkins LTS, the Docker CLI, the Allure 2 CLI in `/opt/allure`, and the plugins (Pipeline, Git, GitHub, Allure, Stage View, configuration-as-code, job-dsl). It sets `runSetupWizard=false`. |
| `ci/jenkins/casc.yaml` | Creates the admin user (admin / admin123) and uses **Job DSL** to create the `adactin-playwright` pipeline job, which runs the `Jenkinsfile` from your GitHub repo |
| `ci/jenkins/init.groovy.d/allure-tool.groovy` | Registers the Allure tool named `allure` at start-up |
| `ci/jenkins/docker-compose.yml` | Runs Jenkins on port 8080 and mounts `/var/run/docker.sock`, so Jenkins can use the host's Docker |

**Why "as code"?** The CI server is reproducible, version-controlled and reviewable. If the server is lost, you rebuild it with one command.

### 10.5 Run the pipeline and capture the evidence
```bash
npm run jenkins:build          # jenkins-cli: build adactin-playwright -s -v (waits + streams console)
npm run jenkins:screenshots    # Playwright logs into Jenkins and screenshots every page
```
`scripts/jenkins-build.sh` runs the **Jenkins CLI** inside the container: `build <job> -p SUITE=all -s -v`. Here `-s` waits for the build to finish and `-v` prints the console.
`scripts/jenkins-screenshots.mjs` uses Playwright itself to capture the stage view, console, Allure report, artifacts and configuration.
In the browser the job is at http://localhost:8080/job/adactin-playwright/ (admin / admin123).

### 10.6 Explain the Jenkinsfile stages
| Stage | Command | Purpose |
|---|---|---|
| Checkout | `checkout scm` | Pull the code from GitHub |
| Build Docker Image | `docker build -t adactin-playwright:$BUILD_NUMBER .` | Package the framework |
| Run UI + API Tests | `docker run --name ... image npx playwright test` | Execute the tests in a clean environment |
| (same stage) | `docker cp container:/app/allure-results ./` | Copy the results out of the container |
| post → always | `allure results: [[path: 'allure-results']]` | Publish the **Allure report** in Jenkins |
| post → always | `archiveArtifacts 'screenshots/**, logs/**, ...'` | Make the screenshots and logs downloadable |
| post → always | `docker rm / rmi` | Clean up |

- `returnStatus: true` means failed tests **do not abort** the pipeline. We mark the build **UNSTABLE** (yellow) and the report is still published. Red means an infrastructure failure, yellow means test failures, green means all passed.
- **Triggers:** `githubPush()` runs on push and needs a GitHub webhook to a public Jenkins URL (for example via ngrok). `pollSCM('H/5 * * * *')` checks GitHub every 5 minutes and **works locally without a webhook**. `cron('H 2 * * *')` runs every night. `H` is a "hash" that spreads the start minute so jobs don't all begin together.
- **Why `docker cp` and not a `-v` volume?** Jenkins itself runs in a container. A `-v $WORKSPACE:...` path would be resolved on the **host**, where it doesn't exist. `docker cp` always copies to wherever the docker CLI runs.

### 10.7 Screenshots for submission
`npm run jenkins:screenshots` creates all of them in `docs/jenkins-screenshots/`: the Docker run terminal, the stage view, the console output, the Allure overview, Allure suites, the build summary with artifacts, the archived artifacts, and the job configuration. The exact copy-paste sequence is in **[TERMINAL_STEPS.md](TERMINAL_STEPS.md)**.

---

## 11. Demo script for the presentation

1. **(1 min)** Show the architecture diagram `docs/architecture.png` and walk the layers top to bottom.
2. **(2 min)** Open `pages/BasePage.js` and `pages/LoginPage.js`, and explain POM and inheritance.
3. **(1 min)** Open `testdata/ui/loginData.json` and `tests/ui/01_login.spec.js`, and show the loop that generates 3 tests.
4. **(1 min)** Open `fixtures/baseTest.js` and explain fixtures, the auto hook, and the failure screenshot.
5. **(2 min)** Run `HEADLESS=false SLOW_MO=300 npx playwright test -g "TC_UI_11" --project=ui` to show the live end-to-end booking.
6. **(1 min)** Run `npm run test:api` and show 7 green tests in about 8 seconds.
7. **(2 min)** Run `npm run allure:generate && npm run allure:open` and show the summary, a test's steps, the screenshot, the log and the timings.
8. **(2 min)** Show the Dockerfile and Jenkinsfile, then the Jenkins screenshots or a live build.
9. **(30 s)** Mention the bugs found: Last Name blank and wrong Room Type on the confirmation page.

---

## 12. Viva questions and answers

**Playwright basics**
1. **Why Playwright over Selenium?** It auto-waits (fewer flaky tests), has a built-in runner, assertions, reports, parallel execution, traces and video, includes API testing, uses one API for Chromium, Firefox and WebKit, and is faster because it talks to browsers over a WebSocket/CDP connection instead of WebDriver HTTP.
2. **What is auto-waiting?** Before every action Playwright checks that the element is attached, visible, stable, enabled and receiving events, and keeps retrying until `actionTimeout`.
3. **What is the difference between `locator.isVisible()` and `expect(locator).toBeVisible()`?** `isVisible()` checks once and returns immediately. `expect(...).toBeVisible()` keeps retrying until the timeout. Use `expect` for assertions.
4. **What is the difference between `page.fill` and `locator.fill`?** They do the same thing. Locators are the recommended style because they are reusable and lazy.
5. **What are `browser`, `context` and `page`?** The browser is the process. A context is an isolated, incognito-like session with its own cookies. A page is a tab. Each test gets a fresh context, which keeps tests isolated.
6. **What is a trace?** A recording of every action with DOM snapshots, network and console. Open it with `npx playwright show-trace trace.zip`. We keep traces only for failed tests.
7. **What is headless mode?** The browser runs without a visible window. It is faster and required in CI and Docker. Use `--headed` to watch.
8. **What does `workers: 2` mean?** Two parallel worker processes. Files are distributed between them.
9. **What does `retries` do?** It re-runs a failed test. A test that passes on retry is reported as **flaky**.
10. **What is a tag, and how is it used?** `{ tag: ['@smoke'] }`, run with `--grep @smoke`.

**POM**
11. **What is POM?** A design pattern where each web page is a class that holds its locators and actions. Tests call those methods.
12. **What are the benefits?** Reusability, less duplication, readability, and only one place to change when the UI changes. It separates test logic from page actions.
13. **Why a BasePage?** Common methods (click, type, waits, screenshot, alerts, logout, menu) are written once and inherited by all pages.
14. **Should page objects contain assertions?** No. They describe the page; the tests verify it. (Our only exception is the "known defects" check, and that lives in the test.)
15. **What is the difference between `export default` and named exports?** Default means one main export per file (`import LoginPage from`). Named means several per file (`import { test, expect } from`).

**Data-driven testing**
16. **What is DDT?** The same test logic runs against many data sets that are stored outside the code.
17. **How is it implemented?** We import the JSON and use `for (const user of data.invalidUsers) test(...)`. That generates one test per object.
18. **Why must test titles be unique?** Playwright identifies tests by title and throws "duplicate test title". We include `user.id`.
19. **JSON vs Excel?** JSON is native to JavaScript, needs no library, diffs well in Git and supports nesting. Excel needs a library such as `xlsx`.

**Hooks and fixtures**
20. **What is the order of hooks?** beforeAll → (beforeEach → test → afterEach) × n → afterAll.
21. **What is the difference between beforeAll and beforeEach?** beforeAll runs once per worker or describe block, for expensive shared setup. beforeEach runs before every test, for isolation.
22. **Can I use `page` in beforeAll?** No, because `page` is test-scoped. Use the `browser` fixture and create a context yourself, as `05_session.spec.js` does.
23. **What is a fixture?** A setup/teardown unit that a test requests by name. Code before `use()` is setup and code after it is teardown. It is lazy and composable.
24. **What is an auto fixture?** `{ auto: true }` makes it run for every test even when the test doesn't request it. Ours logs, attaches logs and acts as the global beforeEach/afterEach.
25. **What is globalSetup?** A function that runs once before the whole run, in a separate process. We use it to clean the folders and write Allure categories.
26. **How do you capture a screenshot only on failure?** Check `testInfo.status !== testInfo.expectedStatus` in afterEach or in fixture teardown, plus the config option `screenshot: 'only-on-failure'`.

**Waits**
27. **Implicit vs explicit wait in Playwright?** Playwright has no implicitlyWait. Auto-waiting with the global `actionTimeout` acts as the implicit wait. Explicit waits are `locator.waitFor`, `page.waitForURL`, `waitForLoadState` and `expect(...)` with a timeout.
28. **Why avoid `waitForTimeout`?** It always wastes the full time and still fails if the app is slower. Waiting on a condition is faster and more reliable.

**Alerts**
29. **How do you handle a JS alert?** Register `page.once('dialog', d => d.accept())` **before** the action that opens it. Without a handler Playwright auto-dismisses dialogs.
30. **How do you handle a new tab?** `const [popup] = await Promise.all([page.waitForEvent('popup'), link.click()])`.

**API**
31. **What is APIRequestContext?** Playwright's HTTP client: `request.get/post/put/patch/delete`. It shares cookies with the browser context when created from one.
32. **PUT vs PATCH?** PUT replaces the whole resource. PATCH updates some fields.
33. **What is schema validation, and why do it?** It checks the structure and types of a response with JSON Schema (we use AJV). It catches contract changes even when the status is 200.
34. **How do you measure response time?** `Date.now()` before and after the call, then assert that the difference is below the threshold in the JSON.
35. **How is auth done?** POST /auth returns a token, which is sent as `Cookie: token=...`. Without it the response is 403.
36. **Why serial mode?** The CRUD tests depend on the same bookingId. Serial guarantees the order and skips the rest if one fails.
37. **Which API defects did you notice?** Bad credentials return 200 instead of 401, DELETE returns 201 instead of 200 or 204, and POST returns 200 instead of 201.

**Reporting**
38. **How does Allure get data?** The `allure-playwright` reporter writes `*-result.json` and attachments to `allure-results`, and the `allure generate` command builds the HTML.
39. **How are UI and API in one report?** Both projects run in the same `npx playwright test` with the same reporter and the same `allure-results` folder.
40. **What are Allure severity levels?** blocker, critical, normal, minor, trivial.

**Docker and Jenkins**
41. **Why Docker?** The same environment everywhere ("works on my machine" is solved), no browser or Linux library setup on the CI agent, and it is disposable.
42. **What is the difference between an image and a container?** An image is a read-only template. A container is a running instance of it.
43. **Why the official Playwright image?** It already has browsers and every OS dependency. The version must match the npm package.
44. **`npm ci` vs `npm install`?** `ci` installs exactly from the lock file, is faster and cleaner, and fails if the lock file and package.json disagree.
45. **What is a declarative pipeline?** A structured Jenkinsfile (`pipeline { agent, stages, post }`) kept in the repo as "pipeline as code".
46. **What does `post { always { } }` do?** It runs whatever the result is, so the report is published even when tests fail.
47. **How is the pipeline triggered?** By webhook on push (`githubPush`), by polling (`pollSCM`) or on a schedule (`cron`). Manually with Build Now or Build with Parameters.
48. **What do UNSTABLE and FAILURE mean?** UNSTABLE (yellow) means the build worked but tests failed. FAILURE (red) means the pipeline itself broke.
49. **What does the cron string `H 2 * * *` mean?** Minute = hash (spread out), hour = 2, every day, every month, every weekday. So nightly at around 02:xx.

**Framework / general**
50. **How many test cases, and why?** 20 (the maximum): 13 UI covering login, navigation, alerts, search validation, booking validation, E2E and session security, and 7 API covering full CRUD and auth. Both positive and negative cases.
51. **What bugs did you find?** On the Booking Confirmation page, Last Name is blank and Room Type is wrong ("Deluxe" instead of "Standard"). The user from the course material has expired.
52. **How do you make tests stable on a slow public site?** Explicit waits for slow pages, longer navigation timeouts, retries on CI, web-first assertions, and no hard waits.
53. **How do you run on another environment?** `BASE_URL=... API_BASE_URL=... npm test`, with no code change.
54. **How do you debug a failing test?** Use `npx playwright test --debug` (Inspector), `--headed`, the trace viewer, the failure screenshot and video, and the execution log.
55. **Did you ever see a flaky test?** Yes. In Jenkins build #4, TC_API_07 (DELETE) took **29.4 s** because the public Heroku API was slow. `expectFast` (limit 5000 ms from JSON) correctly failed it. With `retries: 1` on CI, the serial API chain re-ran and passed, so Playwright reported it as **1 flaky**. The response-time check works, and retries absorb temporary network slowness without hiding real bugs, because the flaky result stays visible in the report.

---

## 13. Cheat sheet

```bash
npm install && npx playwright install chromium     # setup
npm test                                           # all 20
npm run test:ui | test:api | test:smoke            # subsets
npx playwright test -g "TC_UI_08"                  # single test
npx playwright test tests/ui/01_login.spec.js --project=ui --headed
HEADLESS=false SLOW_MO=500 npm run test:ui         # slow visual demo
npx playwright test --debug                        # inspector
npx playwright codegen https://adactinhotelapp.com # record locators
npm run allure:generate && npm run allure:open     # Allure report
npm run report:html                                # Playwright report
npx playwright show-trace test-results/<dir>/trace.zip
docker build -t adactin-playwright . && docker run --rm --ipc=host adactin-playwright
npm run jenkins:up && npm run jenkins:build      # Jenkins (needs REPO_URL)
npm run jenkins:screenshots                       # Jenkins evidence screenshots
```

| Thing | Value |
|---|---|
| App credentials | `haristester01` / `haristester01` |
| API credentials | `admin` / `password123` |
| Playwright version | 1.65.1 (the Docker tag must match) |
| Docker image | `mcr.microsoft.com/playwright:v1.65.1-noble` |
| Test count | 13 UI + 7 API = 20 |
| Typical run time | about 1–1.5 minutes with 2 workers |

Key Adactin locators: `#username #password #login .auth_error #location #hotels #room_type #room_nos #datepick_in #datepick_out #adult_room #Submit #location_span #checkin_span #checkout_span #radiobutton_0 #continue #first_name #last_name #address #cc_num #cc_type #cc_exp_month #cc_exp_year #cc_cvv #book_now #order_no #logout input[name=cancelall] td.reg_success`

---

## 14. Troubleshooting

| Problem | Fix |
|---|---|
| `Executable doesn't exist ... chromium` | `npx playwright install chromium` |
| A test times out on Booked Itinerary | The shared account has many bookings and the page is slow. Rerun; the timeout is already 120 s |
| `allure: command not found` | Use `npx allure ...` or the npm scripts |
| `docker: command not found` | Install and start Docker Desktop |
| Jenkins: `docker: not found` | Use our `ci/jenkins` image (it includes the Docker CLI) and check that the `docker.sock` volume is mounted |
| Jenkins: `permission denied ... docker.sock` | The compose file runs Jenkins as `user: root`. Recreate it with `docker compose ... up -d --build` |
| Jenkins: `No such DSL method 'allure'` | The Allure plugin is missing. Rebuild Jenkins with `npm run jenkins:up` |
| Jenkins: `No such DSL method 'githubPush'` | Install the GitHub plugin, or delete that one line (pollSCM still triggers on push) |
| Jenkins on an Apple-silicon Mac: the image runs slowly | That's fine. The Playwright image is multi-arch and Docker pulls the arm64 build |
| Login suddenly fails for everyone | The Adactin demo account may have been reset. Register a new account at adactinhotelapp.com and update `loginData.json` |
| Restful-Booker returns 503 | The public Heroku app is sleeping or restarting. Wait a minute and rerun |
