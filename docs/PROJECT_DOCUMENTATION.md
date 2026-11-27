# Project Documentation
## Automation Framework using Playwright with JavaScript
**Application:** Adactin Hotel App (UI) + Restful-Booker (API)
**Student:** Muhammad Zohib (23K-0602)

---

## 1. Objective

This project builds a maintainable automation framework that follows industry practice. It:
- automates the **Adactin Hotel App** web UI (login, search, booking, navigation, alerts, session),
- automates a **hotel-booking REST API** (Restful-Booker) with GET, POST, PUT, PATCH and DELETE,
- uses the **Page Object Model**, **JSON data-driven testing**, **hooks/fixtures** and a **utilities layer**,
- produces one **Allure report** that contains both the UI and the API results,
- runs inside **Docker** and through a **Jenkins** declarative pipeline.

**Why a separate API?** Adactin only exposes legacy SOAP/REST "web services" behind a sign-up form, and it has no open, documented REST API. Restful-Booker is a public **hotel booking** API made for testing practice, so it fits the domain and supports every HTTP method the project requires.

---

## 2. Architecture

![Architecture](architecture.png)

(The source of the diagram is `docs/architecture.html`.)

### Layer by layer

| # | Layer | Files | Responsibility |
|---|---|---|---|
| 1 | CI/CD | `Jenkinsfile`, `Dockerfile`, `ci/jenkins/*` | Pull code, build the image, run tests, publish the report |
| 2 | Runner & config | `playwright.config.js`, `config/env.config.js`, `hooks/global-*.js` | Projects (ui/api), timeouts, retries, reporters, environment variables |
| 3 | Test suites | `tests/ui/*.spec.js`, `tests/api/*.spec.js` | Only the test **logic** and the **assertions** |
| 3b | Hooks / fixtures | `fixtures/baseTest.js` + hooks inside the specs | Setup and teardown, injecting page objects, failure screenshots, logs |
| 4 | Page objects / API client | `pages/*.js`, `api/BookingApi.js` | Locators and actions, plus HTTP calls |
| 5 | Test data | `testdata/**/*.json` | Inputs, expected results, endpoints, schemas |
| 6 | Utilities | `utilities/*.js` | Logging, screenshots, waits, alerts, schema validation, data reading |
| 7 | Systems under test | adactinhotelapp.com, restful-booker | |
| 8 | Reporting | `allure-results/` → `allure-report/`, `playwright-report/`, `logs/`, `screenshots/` | |

### Execution flow

```
JSON test data ─► Test script ─► Page Object / API client ─► Browser / HTTP ─► Application
                       │                                                         │
                       └──── hooks (setup/teardown, logs, screenshots) ◄─────────┘
                                             │
                                             ▼
                               allure-results ─► Allure report (Jenkins)
```

---

## 3. Requirement → implementation map

| Requirement | Where it is implemented |
|---|---|
| **POM** | `pages/BasePage.js` is the parent class with the generic methods, and 7 page classes extend it. Tests never contain locators. |
| Separate class per page | LoginPage, SearchHotelPage, SelectHotelPage, BookHotelPage, BookingConfirmationPage, BookedItineraryPage, LogoutPage |
| **Data-driven (JSON)** | `testdata/ui/loginData.json` generates TC_UI_01 to 03 through a `for...of` loop. The search, booking, navigation and API data also live in JSON. |
| **Reporting (Allure)** | `allure-playwright` reporter in `playwright.config.js`; `allurerc.mjs`; epics, features, stories, severity, parameters and issues set through `allure-js-commons` |
| Summary / pass-fail / time | Allure overview, the Suites tree, and the durations on each test |
| Screenshots of failures | `screenshot: 'only-on-failure'` in the config, plus `captureOnFailure()` in the `page` fixture and in the session `afterEach` |
| Logs | `utilities/logger.js` writes to the console, to `logs/execution.log`, and to an "Execution Log" attachment on every test |
| **Login/Logout** | `LoginPage.login()`, `BasePage.logout()`, `BookingConfirmationPage.clickLogout()` |
| **Navigation** | `BasePage.navigate()`, `BasePage.navigateViaMenu()` |
| **Waits (explicit and implicit)** | Implicit: the global `actionTimeout` and `expect.timeout`, which drive Playwright's auto-wait. Explicit: `utilities/waitUtils.js` |
| **Screenshots** | `utilities/screenshotUtils.js` → `takeScreenshot()`, `captureOnFailure()` |
| **Alerts / popups** | `utilities/alertUtils.js` → `handleDialog()`, `handlePopupWindow()`; used in TC_UI_05 |
| **Utilities layer** | `utilities/` folder (6 files) |
| **Hooks** | Global: `hooks/global-setup.js` and `global-teardown.js`. Per test: the auto fixture in `baseTest.js`. In specs: `beforeAll`, `afterAll`, `beforeEach` and `afterEach` in every suite. Browser setup and closure: `05_session.spec.js`. API context setup and disposal: `01_bookingApi.spec.js`. |
| **API automation** | `api/BookingApi.js` and `tests/api/01_bookingApi.spec.js` (APIRequestContext and the `request` fixture) |
| GET/POST/PUT/PATCH/DELETE | TC_API_04 / 01, 02, 03 / 05 / 06 / 07 |
| Status, body, schema, headers, time | Helpers `expectSchema`, `expectJsonHeaders` and `expectFast` in the API spec, plus `utilities/schemaValidator.js` (AJV) |
| API data in JSON | `testdata/api/apiData.json`, `testdata/schemas/*.json` |
| API results in the same report | The `ui` and `api` projects write into the same `allure-results` folder |
| **Docker** | `Dockerfile`, based on `mcr.microsoft.com/playwright:v1.65.1-noble` |
| **Jenkins** | `Jenkinsfile`: declarative pipeline with Checkout, Build, Test, Allure, archive, and push/poll/cron triggers |

---

## 4. Test cases (20)

### UI (Adactin Hotel App)

| ID | Title | Type | Data source | Expected result |
|---|---|---|---|---|
| TC_UI_01 | Login with a valid user | Positive, data-driven | loginData.validUsers[0] | Search Hotel page, "Hello haristester01!" |
| TC_UI_02 | Login rejected: expired or unregistered user | Negative, data-driven | loginData.invalidUsers[0] | "Invalid Login details…" |
| TC_UI_03 | Login rejected: wrong password | Negative, data-driven | loginData.invalidUsers[1] | "Invalid Login details…" |
| TC_UI_04 | The top menu reaches every page | Positive, data-driven loop | navigationData.menus | Correct URL for each menu, user still logged in |
| TC_UI_05 | Confirm popup on Booked Itinerary is dismissed | Alert handling | navigationData | Dialog type is `confirm` with the expected text; nothing cancelled |
| TC_UI_06 | Search without a Location | Negative | searchData.missingLocation | "Please Select a Location" |
| TC_UI_07 | Check-Out date before Check-In date | Negative | searchData.invalidDates | Both date error messages are shown |
| TC_UI_08 | A valid search returns hotels | Positive | searchData.validSearch | Result row has the expected hotel, location, room type and "2 Days" |
| TC_UI_09 | Book Now with the guest details missing | Negative | bookingData | 3 mandatory-field errors |
| TC_UI_10 | Book Now with an invalid card number | Negative | bookingData.invalidCard | "Please Enter your 16 Digit Credit Card Number" |
| TC_UI_11 | End-to-end booking | E2E | search + booking data | 10-character order number, confirmation details, logout |
| TC_UI_12 | Logout ends the session | Positive and security | loginData, navigationData | Logout message; a protected page sends the user back to login |
| TC_UI_13 | A protected page needs a login | Security | navigationData | Redirected to the login page, no Logout link |

### API (Restful-Booker)

| ID | Method and endpoint | Validations |
|---|---|---|
| TC_API_01 | POST /auth (valid) | 200, token schema, JSON header, response time |
| TC_API_02 | POST /auth (invalid) | `reason = "Bad credentials"`, no token, response time |
| TC_API_03 | POST /booking | 200, response schema, body equals the payload, header, time |
| TC_API_04 | GET /booking/:id and GET /booking?firstname&lastname | 200, schema, body, header, time, list schema, id present in the list |
| TC_API_05 | PUT /booking/:id (token cookie) | 200, schema, body equals the new payload |
| TC_API_06 | PATCH /booking/:id | Patched fields changed, other fields kept |
| TC_API_07 | DELETE /booking/:id | 201, then a GET returns 404 |

**Last run:** 20/20 passed in about 1.1 minutes locally (2 workers).

---

## 5. Defects found by the framework

Adactin is a training application with **deliberate bugs**. The framework found these:

| # | Where | Defect | How it is handled |
|---|---|---|---|
| D1 | Booking Confirmation | **Last Name is blank** although it was entered | TC_UI_11 logs a WARN and adds a "Known defect" annotation and an Allure issue link |
| D2 | Booking Confirmation | **Room Type shows "Deluxe"** although "Standard" was searched and booked (the Select Hotel page shows the correct value) | Same as D1 |
| D3 | Restful-Booker /auth | Bad credentials return **HTTP 200** instead of 401 | TC_API_02 checks the body (`reason`) and documents the behaviour |
| D4 | Adactin login data | User `RandomGuy9571` from the course material has expired | It is used as negative data in TC_UI_02 |

Known defects are recorded but they do not fail the E2E flow. A permanent red test hides new regressions, so the defect is reported to the team and the test stays green for everything else.

---

## 6. Hooks and fixtures in detail

| Level | Hook | What it does |
|---|---|---|
| Whole run | `globalSetup` | Cleans `allure-results`, `screenshots` and `logs`, writes Allure `categories.json`, and logs the run start |
| Whole run | `globalTeardown` | Logs the run end and prints where the reports are |
| Every test | auto fixture `testHooks` | **before**: logs START. **after**: logs END with the status and duration, logs the error message, and attaches the execution log to Allure |
| Every UI test | `page` fixture override | **after**: takes a full-page screenshot when the test failed and saves it to `screenshots/FAILED_*.png` |
| Suite | `beforeAll` / `afterAll` | Login suite: logs the data-set count. Session suite: **creates and closes the browser context**. API suite: **creates the APIRequestContext, gets the token, deletes leftover data and disposes the context** |
| Test | `beforeEach` | Sets Allure epic and feature, opens the login page, and in the Book suite navigates to the Book page |
| Test | `afterEach` | Session suite: failure screenshot |

---

## 7. Reporting

- **Allure 3** generates a single-file HTML report from `allure-results/`, using `allurerc.mjs`.
- Each test shows its steps (`test.step`), its Playwright actions (`detail: true`), parameters, severity, tags, attachments (screenshots, failure screenshot, video, trace, execution log) and its duration.
- **Categories:** assertion failures, timeouts and broken tests.
- **Environment:** application URL, API URL, browser, Node, OS and CI flag.
- On Jenkins the **Allure Jenkins Plugin** builds the same report from the copied `allure-results`.

---

## 8. CI/CD

### Dockerfile
1. `FROM mcr.microsoft.com/playwright:v1.65.1-noble` provides Node and browsers with every Linux dependency. Its version **must match** `@playwright/test`.
2. Copy `package*.json` and run `npm ci`. This is a cached layer, so it is fast when only the tests change.
3. Copy the source and run `CMD npx playwright test`.

### Jenkinsfile stages
1. **Checkout**: `checkout scm` pulls the code from GitHub.
2. **Build Docker Image**: `docker build -t adactin-playwright:<build#> .`
3. **Run UI + API Tests in Docker**: `docker run` (the `SUITE` parameter selects all, ui, api or smoke). Then `docker cp` copies allure-results, screenshots, logs and the reports out of the container. If any test fails, the build is marked **UNSTABLE**.
4. **post / always**: publishes the **Allure report**, runs `archiveArtifacts` on the screenshots, logs and reports, and removes the container and image.

**Triggers:** `githubPush()` for webhooks, `pollSCM('H/5 * * * *')` to poll for commits, and `cron('H 2 * * *')` for a nightly run.

---

## 9. Design decisions

| Decision | Reason |
|---|---|
| Fixtures instead of creating page objects with `new` in every test | Less boilerplate, lazy creation, and the logger is injected automatically |
| Per-test hooks are auto fixtures, not a top-level `beforeEach` in a shared module | Node caches modules, so a hook in an imported file registers only for the first spec file |
| Separate `ui` and `api` projects | API tests never launch a browser, can be run alone, and still end up in the same report |
| Serial mode for the API CRUD chain | The tests share `bookingId` (create → read → update → delete). `afterAll` deletes the booking if a test failed midway |
| `docker cp` instead of volume mounts in Jenkins | It works even when Jenkins itself runs inside Docker, where a host path is not the same as the container path |
| Passwords and card numbers masked in logs | Security good practice |
| `retries: 1` only on CI | Absorbs network flakiness from public demo sites without hiding problems locally |
