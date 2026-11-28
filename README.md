# Adactin Hotel App: Playwright (JavaScript) Automation Framework

UI and API test automation framework built with **Playwright + JavaScript**:

| | |
|---|---|
| **UI under test** | https://adactinhotelapp.com/ (hotel booking web app) |
| **API under test** | https://restful-booker.herokuapp.com (public hotel-booking REST API, because Adactin has no public REST API) |
| **Design pattern** | Page Object Model (POM) + API client object |
| **Test data** | JSON files (data-driven) |
| **Hooks** | Global setup/teardown, `beforeAll/afterAll/beforeEach/afterEach`, custom fixtures |
| **Reporting** | Allure (main) + Playwright HTML (backup) |
| **CI/CD** | Docker (official Playwright image) + Jenkins declarative pipeline |
| **Test cases** | 20 (13 UI + 7 API) |

> Full documentation: [docs/PROJECT_DOCUMENTATION.md](docs/PROJECT_DOCUMENTATION.md)
> Study guide / viva prep: [docs/STUDY_GUIDE.md](docs/STUDY_GUIDE.md)
> Architecture diagram: [docs/architecture.png](docs/architecture.png)
> **Do-everything-from-terminal guide:** [docs/TERMINAL_STEPS.md](docs/TERMINAL_STEPS.md)
> **Viva code map (where is X? how do I change Y?):** [docs/VIVA_CODE_MAP.md](docs/VIVA_CODE_MAP.md)

---

## 0. Run EVERYTHING with one command

```bash
./run-all.sh          # all 13 steps: Part 01 -> Part 02 -> Part 03 -> hooks -> API -> full run -> Allure -> Docker -> Jenkins -> zip
./run-all.sh demo     # same, but pauses before each step (good for the viva)
./run-all.sh quick    # skips the per-manual demos and goes straight to the full run
./run-all.sh 9 10     # only the chosen steps (see ./run-all.sh list)
```
At the end it prints a PASS/FAIL/SKIP summary. If Docker isn't running, steps 11 and 12 are skipped.

---

## 1. Prerequisites

| Tool | Version | Needed for |
|---|---|---|
| Node.js | 18+ (tested on 22.14) | running tests |
| npm | 9+ | installing packages |
| Docker Desktop | any recent | Docker run + Jenkins |
| Git + GitHub account | any | Jenkins pulls code from GitHub |

Java is **not** needed locally, because the local report uses Allure 3, which runs on Node. Jenkins brings its own Java for the Allure plugin.

## 2. Setup

```bash
cd "FINAL PROJECT"
npm install                          # installs Playwright, Allure, AJV
npx playwright install chromium      # downloads the browser
```

## 3. Running the tests

| Command | What it does |
|---|---|
| `npm test` | Run **all 20 tests** (UI and API) |
| `npm run test:ui` | Only the 13 UI tests (`--project=ui`) |
| `npm run test:api` | Only the 7 API tests (`--project=api`) |
| `npm run test:smoke` | Only tests tagged `@smoke` |
| `npm run test:headed` | UI tests with a visible browser |
| `npx playwright test tests/ui/01_login.spec.js --project=ui --headed` | One file, visible browser |
| `npx playwright test -g "TC_UI_11"` | One test by name |
| `HEADLESS=false SLOW_MO=500 npm run test:ui` | Slow, visible run (good for a demo) |

## 4. Reports

```bash
npm run allure:generate     # builds allure-report/index.html (single file)
npm run allure:open         # opens it in the browser
# or: open allure-report/index.html

npm run report:html         # Playwright's own HTML report
```

The Allure report shows the **test summary**, **pass/fail results**, **steps**, **screenshots** (on failure and at key steps), **execution time**, the **execution log of each test**, environment info and failure categories.

Other outputs:
- `logs/execution.log` holds the timestamped log of the whole run
- `screenshots/` holds step screenshots and `FAILED_*.png` failure screenshots
- `test-results/` holds the trace (`trace.zip`) and video for failed tests. Open a trace with `npx playwright show-trace <path>`.

## 5. Docker

```bash
docker build -t adactin-playwright .
docker run --rm --ipc=host adactin-playwright                       # all tests
docker run --rm --ipc=host adactin-playwright npx playwright test --project=api
npm run docker:run          # same, but results are mounted back to your machine
```

## 6. Jenkins (fully automatic, all from the terminal)

```bash
export REPO_URL="https://github.com/MuhammadZohibAZ/SOFTWARE-TESTING-PROJECT.git"
npm run jenkins:up            # Jenkins + plugins + Allure + admin user + pipeline job (Configuration as Code)
npm run jenkins:build         # triggers the pipeline and streams the console
npm run jenkins:screenshots   # saves the Jenkins screenshots to docs/jenkins-screenshots/
```
Jenkins runs at http://localhost:8080 with the login **admin / admin123**.
Full copy-paste walkthrough, including the Docker and GitHub install: **[docs/TERMINAL_STEPS.md](docs/TERMINAL_STEPS.md)**

## 7. Project structure

```
FINAL PROJECT/
├── api/BookingApi.js            API client (the "page object" for the REST API)
├── ci/jenkins/                  self-configuring Jenkins (Dockerfile, compose, casc.yaml, init script)
├── scripts/                     jenkins-build.sh, jenkins-screenshots.mjs
├── config/env.config.js         all settings (URLs, timeouts, headless...)
├── docs/                        documentation, study guide, architecture diagram
├── fixtures/baseTest.js         custom fixtures + per-test hooks (beforeEach/afterEach)
├── hooks/global-setup.js        runs once before all tests
├── hooks/global-teardown.js     runs once after all tests
├── pages/                       Page Object Model (BasePage + 7 pages)
├── testdata/ui/*.json           UI test data
├── testdata/api/apiData.json    API endpoints, payloads, expected results
├── testdata/schemas/*.json      JSON schemas for API response validation
├── tests/ui/*.spec.js           13 UI test cases
├── tests/api/*.spec.js          7 API test cases
├── utilities/                   logger, screenshots, waits, alerts, schema validator, data reader
├── run-all.sh                   ONE script that runs the whole project end-to-end
├── Dockerfile, .dockerignore    container definition
├── Jenkinsfile                  CI/CD pipeline
├── allurerc.mjs                 Allure report settings
└── playwright.config.js         Playwright runner configuration
```
