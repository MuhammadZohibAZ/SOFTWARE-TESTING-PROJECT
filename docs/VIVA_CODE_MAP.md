# VIVA CODE MAP: "Show me where..." and "Change this..."

This file is for the live part of the viva, when the teacher says:
- **"Show me where X is in the code"**: use **Part B (Concept → File:Line)**
- **"Change / add something now"**: use **Part C (Live-change recipes)**

Keep this file open in VS Code during the viva.

---

## Part A: How to find anything quickly in VS Code

| Shortcut (Mac) | What it does | Example |
|---|---|---|
| `Cmd + P` | Open a file by name | type `LoginPage` and press Enter |
| `Ctrl + G` | Go to a line number | `Ctrl+G` → `41` |
| `Cmd + Shift + F` | Search the whole project | search `handleDialog` |
| `Cmd + F` | Search the current file | |
| `F12` or `Cmd + Click` | Go to definition | Cmd+Click `login(` in a test jumps to LoginPage |
| `Shift + F12` | Find all usages | on `logout` shows every caller |
| `Cmd + Shift + O` | List the methods in a file | in BasePage.js |
| `` Ctrl + ` `` | Open the terminal | |

**Golden rule for explaining any test:**
**Test** (what to check) → **Page Object** (how to do it) → **JSON** (with what data) → **Utility** (helper) → **Report**

---

## Part B: Concept → File:Line

### B1. Configuration
| Concept | File : Line |
|---|---|
| Global setup/teardown registered | `playwright.config.js:13` |
| Test timeout (180 s) | `playwright.config.js:16`, value in `config/env.config.js:21` |
| Parallel workers (2) | `playwright.config.js:20`, value in `config/env.config.js:28` |
| Retries (1 on CI) | `playwright.config.js:21` |
| Reporters (list, html, **allure**) | `playwright.config.js:32` |
| Headless mode | `playwright.config.js:51` |
| **Implicit wait** (`actionTimeout`) | `playwright.config.js:52`, value in `config/env.config.js:22` |
| Screenshot on failure (config) | `playwright.config.js:54` |
| `ui` project (Chromium, baseURL) | `playwright.config.js:64` |
| `api` project (no browser) | `playwright.config.js:69` |
| Application URL | `config/env.config.js:10` |
| API URL | `config/env.config.js:14` |
| Allure report settings (single file) | `allurerc.mjs` |

### B2. Page Object Model
| Concept | File : Line |
|---|---|
| Parent class **BasePage** | `pages/BasePage.js:13` |
| Generic **navigation** | `pages/BasePage.js:27` (`navigate`), `:37` (`navigateViaMenu`) |
| Generic **click / type / select** | `pages/BasePage.js:44`, `:49`, `:54` |
| Explicit wait wrapper | `pages/BasePage.js:68` |
| Screenshot wrapper | `pages/BasePage.js:78` |
| **Accept / dismiss alert** | `pages/BasePage.js:84`, `:90` |
| **Reusable Logout** | `pages/BasePage.js:97` |
| **Inheritance** (`extends BasePage`) | `pages/LoginPage.js:6` |
| `super()` call | `pages/LoginPage.js:8` |
| **Locators** (example `#username`) | `pages/LoginPage.js:11` |
| **Reusable Login** | `pages/LoginPage.js:41` |
| Password masked in logs | `pages/LoginPage.js:30` |
| Card number masked in logs | `pages/BookHotelPage.js:37` |
| Search form method | `pages/SearchHotelPage.js:29` (fill), `:46` (fill + submit) |
| Select hotel | `pages/SelectHotelPage.js:26` |
| Complete booking form | `pages/BookHotelPage.js:51` |
| Explicit wait for confirmation page | `pages/BookingConfirmationPage.js:24` |
| Read order number (wait for value) | `pages/BookingConfirmationPage.js:28` |
| Explicit wait on a slow page (120 s) | `pages/BookedItineraryPage.js:23` |
| Alert-triggering action | `pages/BookedItineraryPage.js:32` |
| Logout success message locator | `pages/LogoutPage.js:10` |
| **POM for API** (API client class) | `api/BookingApi.js` |

### B3. Data-driven testing (JSON)
| Concept | File : Line |
|---|---|
| Login data (valid + invalid users) | `testdata/ui/loginData.json` |
| Search, booking and navigation data | `testdata/ui/searchData.json`, `bookingData.json`, `navigationData.json` |
| API endpoints, payloads, expected status, max time | `testdata/api/apiData.json` |
| JSON schemas | `testdata/schemas/*.json` |
| **JSON import** in a test | `tests/ui/01_login.spec.js:10` |
| **Loop that generates tests** (valid) | `tests/ui/01_login.spec.js:29` |
| **Loop that generates tests** (invalid) | `tests/ui/01_login.spec.js:51` |
| Data-driven loop inside one test | `tests/ui/02_navigation.spec.js:21` |
| Reading JSON with `fs` (alternative) | `utilities/dataReader.js:12` |

### B4. Hooks and fixtures
| Concept | File : Line |
|---|---|
| **Global setup** (clean folders, Allure categories) | `hooks/global-setup.js:16`, `:26` |
| **Global teardown** | `hooks/global-teardown.js:13` |
| Custom fixtures created (`base.extend`) | `fixtures/baseTest.js:33` |
| Logger fixture (one per test) | `fixtures/baseTest.js:35` |
| **Auto fixture = global beforeEach/afterEach** | `fixtures/baseTest.js:41` |
| The point where the test runs (`await use()`) | `fixtures/baseTest.js:47` |
| Log attached to the report | `fixtures/baseTest.js:57` |
| `auto: true` | `fixtures/baseTest.js:59` |
| **Screenshot on failure** (page fixture) | `fixtures/baseTest.js:65` and `:67` |
| Page objects injected as fixtures | `fixtures/baseTest.js:72` onwards |
| **Setup fixture: already logged in** | `fixtures/baseTest.js:81` |
| API client fixture (`request`) | `fixtures/baseTest.js:90` |
| `beforeAll` / `beforeEach` / `afterAll` (login) | `tests/ui/01_login.spec.js:14`, `:18`, `:24` |
| `beforeEach` as common setup (reach the Book page) | `tests/ui/04_bookHotel.spec.js:16` |
| **Browser setup** in `beforeAll` (`newContext`) | `tests/ui/05_session.spec.js:29`–`30` |
| Test initialisation (`clearCookies`) | `tests/ui/05_session.spec.js:36`–`39` |
| `afterEach` failure screenshot | `tests/ui/05_session.spec.js:43` |
| **Browser closure** in `afterAll` | `tests/ui/05_session.spec.js:50` |
| API context setup in `beforeAll` | `tests/api/01_bookingApi.spec.js:53`–`54` |
| API cleanup + `dispose()` in `afterAll` | `tests/api/01_bookingApi.spec.js:69`–`74` |

### B5. Utilities layer
| Concept | File : Line |
|---|---|
| Logger writes to a file | `utilities/logger.js:25` |
| Full log text for the report | `utilities/logger.js:46` |
| `takeScreenshot()` | `utilities/screenshotUtils.js:19` |
| `captureOnFailure()` | `utilities/screenshotUtils.js:33` |
| Failure check (`status !== expectedStatus`) | `utilities/screenshotUtils.js:34` |
| Implicit vs explicit wait explanation | `utilities/waitUtils.js:4` |
| Explicit waits | `utilities/waitUtils.js:18` (visible), `:29` (URL), `:34` (page load), `:44` (input value) |
| Hard wait (avoid) | `utilities/waitUtils.js:50` |
| **Alert handler** | `utilities/alertUtils.js:18` |
| Listener registered **before** the click | `utilities/alertUtils.js:20` |
| New tab / popup window handler | `utilities/alertUtils.js:36` |
| AJV schema validator | `utilities/schemaValidator.js:9`, `:11` |

### B6. Test cases
| Test | File : Line |
|---|---|
| TC_UI_01 valid login (loop) | `tests/ui/01_login.spec.js:30` |
| TC_UI_02, 03 invalid login (loop) | `tests/ui/01_login.spec.js:52` |
| TC_UI_04 menu navigation | `tests/ui/02_navigation.spec.js:16` |
| TC_UI_05 **alert** (dismiss confirm) | `tests/ui/02_navigation.spec.js:30` (assertion `:44`) |
| TC_UI_06 no location | `tests/ui/03_searchHotel.spec.js:17` |
| TC_UI_07 wrong dates | `tests/ui/03_searchHotel.spec.js:27` |
| TC_UI_08 valid search | `tests/ui/03_searchHotel.spec.js:41` |
| TC_UI_09 missing guest details | `tests/ui/04_bookHotel.spec.js:25` |
| TC_UI_10 invalid card | `tests/ui/04_bookHotel.spec.js:40` |
| TC_UI_11 **end-to-end** booking | `tests/ui/04_bookHotel.spec.js:51` |
| Known defects (Last Name, Room Type) | `tests/ui/04_bookHotel.spec.js:78` |
| TC_UI_12 logout | `tests/ui/05_session.spec.js:53` |
| TC_UI_13 unauthorised access | `tests/ui/05_session.spec.js:75` |
| Serial mode | `tests/ui/05_session.spec.js:23`, `tests/api/01_bookingApi.spec.js:46` |

### B7. API automation
| Concept | File : Line |
|---|---|
| Generic request sender | `api/BookingApi.js:24` |
| **Response time** measured | `api/BookingApi.js:26` |
| Auth cookie (token) | `api/BookingApi.js:43` |
| POST /auth | `api/BookingApi.js:48` |
| GET list / GET by id | `api/BookingApi.js:52`, `:56` |
| POST / PUT / PATCH / DELETE | `api/BookingApi.js:60`, `:64`, `:68`, `:72` |
| **Header** check helper | `tests/api/01_bookingApi.spec.js:33` |
| **Response time** check helper | `tests/api/01_bookingApi.spec.js:36` |
| **Schema** check helper | `tests/api/01_bookingApi.spec.js:39` |
| TC_API_01 to 07 | `tests/api/01_bookingApi.spec.js:77, 89, 103, 121, 142, 156, 174` |
| `bookingId` shared between tests | `tests/api/01_bookingApi.spec.js:117` |

### B8. Reporting
| Concept | Where |
|---|---|
| Allure reporter + environment info | `playwright.config.js:32` |
| Epic, feature, story, severity labels | e.g. `tests/ui/01_login.spec.js:32` (`allure.severity`) |
| Steps in the report (`test.step`) | e.g. `tests/ui/01_login.spec.js:35` |
| Failure categories | `hooks/global-setup.js:26` |
| Report output | `allure-results/` (raw), `allure-report/index.html`, `report/Allure-Report.html` |

### B9. CI/CD
| Concept | File : Line |
|---|---|
| Base image (official Playwright) | `Dockerfile:8` |
| Install dependencies | `Dockerfile:23` |
| Default command | `Dockerfile:31` |
| Pipeline triggers (push, poll, nightly) | `Jenkinsfile:18`–`21` |
| Parameter SUITE | `Jenkinsfile:31` |
| Stages: Checkout, Build, Test | `Jenkinsfile:41`, `:49`, `:56` |
| Failing tests don't stop the pipeline | `Jenkinsfile:66` |
| Copy results out of the container | `Jenkinsfile:77` |
| UNSTABLE status | `Jenkinsfile:85` |
| Publish Allure, archive artifacts | `Jenkinsfile:93`, `:96`, `:99` |
| Jenkins as code: no wizard | `ci/jenkins/Dockerfile:39` |
| Jenkins admin user, job creation | `ci/jenkins/casc.yaml:9`, `:26` |
| Jenkins uses host Docker | `ci/jenkins/docker-compose.yml` (docker.sock volume) |

---

## Part C: Live-change recipes (most likely viva tasks)

> After **any** change, save with `Cmd + S`, then run only the affected test so the demo is fast.

### C1. "Add one more login data set" (data-driven proof)
**File:** `testdata/ui/loginData.json`. Add a new object to `invalidUsers` (watch the comma):
```json
    ,
    {
      "id": "TC_UI_03b",
      "scenario": "empty password",
      "username": "haristester01",
      "password": " ",
      "expectedError": "Invalid Login details"
    }
```
Run it:
```bash
npx playwright test tests/ui/01_login.spec.js --project=ui
```
→ **4 tests instead of 3, without touching any code.** That is data-driven testing. (Remove it afterwards so the project stays at 20 tests.)

### C2. "The login button id changed. Fix it." (POM benefit)
**File:** `pages/LoginPage.js` around line 13: `this.loginButton = page.locator('#login');`
Change it in **one place**, and every test that logs in is fixed.
*Talking point: without POM we would edit 13 files.*

### C3. "Make a test fail and show me the screenshot and log"
1. In `testdata/ui/loginData.json`, change `TC_UI_02` `"expectedError"` to `"WRONG TEXT"`.
2. Run it:
```bash
npx playwright test -g "TC_UI_02" --project=ui
ls screenshots/              # FAILED_TC_UI_02...png
npm run allure:generate && npm run allure:open
```
3. In Allure, open TC_UI_02 to see the **Failure Screenshot**, video, trace and **Execution Log**.
4. **Undo the JSON change.**

### C4. "Run the tests on Firefox too"
**File:** `playwright.config.js`. Inside `projects: [ ... ]`, after the `ui` project, add:
```js
    {
      name: 'firefox',
      testDir: './tests/ui',
      use: { ...devices['Desktop Firefox'], baseURL: ENV.baseUrl },
    },
```
Then:
```bash
npx playwright install firefox
npx playwright test --project=firefox -g "TC_UI_01"
```
(WebKit/Safari works the same way with `devices['Desktop Safari']` and `npx playwright install webkit`.)

### C5. "Change the timeout / headless / workers / speed"
| Change | Where | Or without editing code |
|---|---|---|
| Per-action wait (implicit) | `config/env.config.js:22` | |
| Whole-test timeout | `config/env.config.js:21` | |
| Workers | `config/env.config.js:28` | `WORKERS=1 npm test` |
| Show the browser | | `npx playwright test --headed` or `HEADLESS=false npm test` |
| Slow motion | | `SLOW_MO=500 HEADLESS=false npm run test:ui` |
| A different site URL | `config/env.config.js:10` | `BASE_URL=https://... npm test` |
| Timeout for one test only | Inside the test: `test.setTimeout(60000);` | |
| Timeout for one assertion | `await expect(x).toBeVisible({ timeout: 5000 });` | |

### C6. "Add an assertion to a test"
For example, in TC_UI_08 (`tests/ui/03_searchHotel.spec.js`, inside the "Verify results" step) add:
```js
await expect(selectPage.continueButton).toBeEnabled();
await expect(page).toHaveTitle(/Select Hotel/);
```
Common assertions: `toBeVisible`, `toHaveText`, `toContainText`, `toHaveValue`, `toHaveURL`, `toHaveTitle`, `toBeEnabled`, `toBeChecked`, `toHaveCount`, plus `expect(value).toBe / toEqual / toContain / toBeGreaterThan`.

### C7. "Create a new page object and test" (e.g. Change Password page)
1. Create `pages/ChangePasswordPage.js`:
```js
import BasePage from './BasePage.js';

class ChangePasswordPage extends BasePage {
  constructor(page, logger) {
    super(page, logger);
    this.currentPassword = page.locator('#current_pass');
    this.submitButton = page.locator('#Submit');
  }
  async open() {
    await this.navigateViaMenu('Change Password');
  }
}
export default ChangePasswordPage;
```
2. Create the test `tests/ui/06_changePassword.spec.js`:
```js
import { test, expect } from '../../fixtures/baseTest.js';
import ChangePasswordPage from '../../pages/ChangePasswordPage.js';

test('TC_UI_14 - Change Password page opens', async ({ page, loggedIn, logger }) => {
  const cp = new ChangePasswordPage(page, logger);
  await cp.open();
  await expect(page).toHaveURL(/ChangePassword\.php/);
});
```
3. Run it: `npx playwright test -g "TC_UI_14" --project=ui`.
(Optional: register it as a fixture in `fixtures/baseTest.js`, like line 72.)
*If a locator is unknown, find it with:* `npx playwright codegen https://adactinhotelapp.com`

### C8. "Add a new API test" (e.g. health check GET /ping)
1. In `api/BookingApi.js`, under the other endpoint methods, add:
```js
  ping() {
    return this.send('get', this.ep.ping);
  }
```
(`ping` is already in `testdata/api/apiData.json` → `endpoints`.)
2. In `tests/api/01_bookingApi.spec.js`, before the last `});`, add:
```js
  test('TC_API_08 - GET /ping health check', async ({ bookingApi }) => {
    const res = await bookingApi.ping();
    expect(res.status).toBe(201);        // Restful-Booker returns 201 for ping
    expectFast(res);
  });
```
3. Run it: `npm run test:api`.

### C9. "Accept the alert instead of dismissing it"
In `pages/BookedItineraryPage.js:32` the method uses `this.dismissAlert(...)`. Change it to `this.acceptAlert(...)`.
Because no booking checkbox is selected, nothing is actually cancelled.
*Key point:* the dialog listener is registered **before** the click (`utilities/alertUtils.js:20`). Without a listener, Playwright auto-dismisses dialogs.

### C10. "Change the API response-time limit / expected status"
**File:** `testdata/api/apiData.json` → `"maxResponseTimeMs": 5000` or `"expectedStatus"`.
For example, set it to `1` and run `npm run test:api`. The response-time assertion fails, which proves the check works. Then put it back to 5000.

### C11. "Break the JSON schema to show validation works"
In `testdata/schemas/booking.schema.json`, change `"totalprice": { "type": "number" }` to `"string"`.
Run `npm run test:api`. TC_API_04 fails with `"/totalprice must be string"`, and the tests after it are **skipped**, because serial mode stops the chain after a failure. **Undo it afterwards.**

### C12. "Run only one test / file / tag"
```bash
npx playwright test -g "TC_UI_11"                       # by name
npx playwright test tests/ui/03_searchHotel.spec.js      # one file
npx playwright test --grep @smoke                        # by tag
npx playwright test --grep-invert @e2e                   # everything except a tag
npx playwright test --project=api                        # one project
npx playwright test --list                               # list all 20 tests
```
In code: `test.only(...)` runs only that test, `test.skip(...)` skips it, `test.fixme(...)` marks it as broken, and `test.fail(...)` means it is expected to fail.

### C13. "Add a hook"
For example, take a screenshot after **every** test in the search suite. In `tests/ui/03_searchHotel.spec.js`, after the `beforeEach`, add:
```js
  test.afterEach(async ({ searchPage }, testInfo) => {
    await searchPage.screenshot(`after_${testInfo.title}`);
  });
```

### C14. "Add an Allure label / severity / step"
```js
await allure.owner('Muhammad Zohib');
await allure.severity('critical');
await allure.tag('regression');
await test.step('My new step', async () => { /* actions */ });
```

### C15. "Debug a failing test"
```bash
npx playwright test -g "TC_UI_08" --debug                   # Playwright Inspector, step by step
npx playwright test -g "TC_UI_08" --headed                  # watch it run
npx playwright show-trace test-results/<folder>/trace.zip   # time-travel trace
npm run report:html                                         # Playwright HTML report
```

### C16. "Change when Jenkins runs"
**File:** `Jenkinsfile:18`–`21`.
- Every 15 minutes: `cron('H/15 * * * *')`
- Weekdays at 9 am: `cron('H 9 * * 1-5')`
- Cron fields are: minute, hour, day of month, month, day of week.

Push the change, and Jenkins applies it on the next build.

### C17. "Run it in Docker"
```bash
docker build -t adactin-playwright .
docker run --rm --ipc=host adactin-playwright                                   # all
docker run --rm --ipc=host adactin-playwright npx playwright test --project=api  # only API
```

---

## Part D: One-line answers when the teacher points at a file

| File | Say this |
|---|---|
| `playwright.config.js` | "The runner configuration: projects, timeouts, retries, reporters, screenshots, video and trace." |
| `config/env.config.js` | "All settings in one place. Environment variables override them, so the same code runs locally, in Docker and in Jenkins." |
| `pages/BasePage.js` | "The parent of all pages. It holds the generic reusable methods: navigation, actions, waits, screenshots, alerts and logout." |
| `pages/LoginPage.js` | "The login page: its locators in the constructor and its actions as methods. It inherits from BasePage." |
| `fixtures/baseTest.js` | "Custom fixtures that inject the page objects and logger, plus an auto fixture that works as a global beforeEach/afterEach." |
| `hooks/global-setup.js` | "Runs once before all tests: it cleans the folders and prepares the Allure categories." |
| `utilities/*` | "The utilities layer: reusable helpers that are independent of any page." |
| `api/BookingApi.js` | "POM applied to APIs. Tests call methods, and every response returns status, headers, body and duration." |
| `testdata/*.json` | "External test data. Changing the data changes the tests without changing any code." |
| `testdata/schemas/*.json` | "JSON Schemas. AJV checks that the response structure and data types are correct." |
| `tests/ui/*.spec.js` | "Test logic and assertions only. No locators and no raw HTTP calls." |
| `Dockerfile` | "Packages the framework on the official Playwright image so it runs the same everywhere." |
| `Jenkinsfile` | "A declarative pipeline: checkout, build the image, run the tests in the container, then publish Allure and archive the artifacts." |
| `ci/jenkins/*` | "Jenkins Configuration as Code: one command builds a ready Jenkins with plugins, the admin user and the job." |
| `allurerc.mjs` | "Allure 3 settings that build a single-file HTML report." |

---

## Part E: Run the whole project with one file

`run-all.sh` (project root) runs every manual and part of the project in order:

| Step | What it runs | Course link |
|---|---|---|
| 1–3 | Environment check, install, list the 20 tests | Part 01 setup |
| 4 | One login test, headed, in Chromium | **Part 01** execution |
| 5 | Login tests generated from JSON | **Part 02** data-driven |
| 6 | Search + booking + E2E through page classes | **Part 03** POM |
| 7 | Navigation, alert popup, session hooks | Hooks / utilities |
| 8 | API CRUD tests | API automation |
| 9 | All 20 tests together | Full regression |
| 10 | Allure report | Reporting |
| 11 | Docker build + run | CI/CD (Docker) |
| 12 | Jenkins pipeline + screenshots | CI/CD (Jenkins) |
| 13 | Submission zip | Deliverable |

```bash
./run-all.sh         # everything
./run-all.sh demo    # pauses before each step (use this in the viva)
./run-all.sh 5       # only Part 02
./run-all.sh list    # show the steps
```

---

## Part F: Numbers to remember
- **20 tests** = 13 UI + 7 API, all passing in about 1–1.5 minutes
- **7 page classes** + BasePage, and **1 API client**
- **6 utilities**: logger, screenshot, wait, alert, schema validator, data reader
- **4 hooks** + global setup/teardown + an auto fixture
- **2 projects** (ui, api) and **2 workers**
- **Playwright 1.65.1**; the Docker image is `mcr.microsoft.com/playwright:v1.65.1-noble`
- **Bugs found:** Last Name blank and Room Type wrong on the confirmation page; the course user has expired; the API returns 200 for bad credentials
