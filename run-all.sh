#!/usr/bin/env bash
# =====================================================================
#  RUN-ALL.SH  -  runs the WHOLE project, from the first manual to the last
#
#   Part 01  Playwright setup & execution
#   Part 02  Data-driven testing with JSON
#   Part 03  Page Object Model
#   Project  Hooks + utilities + alerts, API automation, full regression,
#            Allure report, Docker, Jenkins CI/CD, submission zip
#
#  USAGE
#    ./run-all.sh                 run every step (1 -> 13)
#    ./run-all.sh demo            same, but pauses before each step (for the viva)
#    ./run-all.sh quick           skip the per-manual demos (steps 4-8), run the rest
#    ./run-all.sh 9               run only step 9
#    ./run-all.sh 9 10 11         run only these steps
#    ./run-all.sh list            show the step list
#
#  OPTIONS (environment variables)
#    HEADED=false   ./run-all.sh  do not open a visible browser in step 4
#    NO_OPEN=true   ./run-all.sh  do not open the Allure report in the browser
#    REPO_URL=...   ./run-all.sh  GitHub repo used by Jenkins (default below)
# =====================================================================

cd "$(dirname "$0")" || exit 1
PROJECT_DIR="$(pwd)"

REPO_URL="${REPO_URL:-https://github.com/MuhammadZohibAZ/SOFTWARE-TESTING-PROJECT.git}"
HEADED="${HEADED:-true}"
NO_OPEN="${NO_OPEN:-false}"
ZIP_NAME="23K-0602_Final_Project.zip"
export QUIET_LOGS=true          # keep console short; full logs go to logs/execution.log
export PATH="$HOME/bin:$PATH"   # gh CLI if installed in ~/bin

# ---------------- pretty output ----------------
B=$'\033[1m'; G=$'\033[32m'; R=$'\033[31m'; Y=$'\033[33m'; C=$'\033[36m'; N=$'\033[0m'
RESULTS=()

banner() {
  echo
  echo "${C}=====================================================================${N}"
  echo "${B}${C} STEP $1 / 13  -  $2${N}"
  echo "${C}=====================================================================${N}"
  echo "${Y}$3${N}"
  echo
}

pause_if_demo() {
  if [ "$MODE" = "demo" ]; then
    read -r -p "${B}Press ENTER to run this step (or type s + ENTER to skip)... ${N}" ans
    [ "$ans" = "s" ] && return 1
  fi
  return 0
}

record() {   # record <step> <title> <exit-code> <seconds>
  if [ "$3" -eq 0 ]; then RESULTS+=("${G}PASS${N}  Step $1  $2  (${4}s)")
  elif [ "$3" -eq 99 ]; then RESULTS+=("${Y}SKIP${N}  Step $1  $2")
  else RESULTS+=("${R}FAIL${N}  Step $1  $2  (${4}s)"); fi
}

docker_ready() { command -v docker >/dev/null 2>&1 && docker info >/dev/null 2>&1; }

# ---------------- the 13 steps ----------------
TITLES=(
  ""
  "Environment check (Node, npm, Git, Docker)"
  "Install dependencies + Chromium browser"
  "List all test cases (20)"
  "PART 01 - Playwright execution: one login test in Chromium, headed"
  "PART 02 - Data-driven testing: login tests generated from JSON"
  "PART 03 - Page Object Model: search + booking + E2E via page classes"
  "Hooks, utilities, alerts: navigation, confirm popup, session (beforeAll/afterAll)"
  "API automation: GET/POST/PUT/PATCH/DELETE, schema, headers, time"
  "FULL REGRESSION: all 20 UI + API tests together"
  "Allure report: generate, save to report/, open"
  "Docker: build image and run all tests inside the container"
  "Jenkins CI/CD: start Jenkins, run pipeline, capture screenshots"
  "Package the submission zip"
)
DESCS=(
  ""
  "Checks that the tools needed by the framework are installed."
  "npm ci installs the exact versions from package-lock.json; then Playwright downloads Chromium."
  "npx playwright test --list  -> shows every test in both projects (ui + api)."
  "Manual Part 01: npx playwright test <file> --project=ui --headed  (you will see the browser)."
  "Manual Part 02: 3 tests are created by a for-loop over testdata/ui/loginData.json."
  "Manual Part 03: tests only call page-object methods (pages/*.js); data comes from JSON."
  "Fixtures + beforeAll/beforeEach/afterEach/afterAll, explicit waits, dialog handling, logout."
  "Playwright APIRequestContext against Restful-Booker, data from testdata/api/apiData.json."
  "npx playwright test  -> both projects, 2 workers, results into allure-results/."
  "allure generate -> allure-report/index.html (single file), copied to report/Allure-Report.html."
  "docker build + docker run with the official Playwright image (mcr.microsoft.com/playwright:v1.65.1-noble)."
  "Jenkins as code (ci/jenkins) -> pipeline: checkout, build image, run tests, publish Allure, archive."
  "Creates ../$ZIP_NAME without node_modules, results folders or .git."
)

step1() {
  local ok=0
  for t in node npm git; do
    if command -v $t >/dev/null 2>&1; then echo "  ${G}✓${N} $t $($t --version 2>&1 | head -1)"; else echo "  ${R}✗ $t missing${N}"; ok=1; fi
  done
  if docker_ready; then echo "  ${G}✓${N} $(docker --version)"; else echo "  ${Y}! Docker not running - steps 11 and 12 will be skipped (start it with: open -a Docker)${N}"; fi
  command -v gh >/dev/null 2>&1 && echo "  ${G}✓${N} gh $(gh --version | head -1 | awk '{print $3}')"
  echo "  Project: $PROJECT_DIR"
  return $ok
}

step2() {
  npm ci && npx playwright install chromium
}

step3() {
  npx playwright test --list
}

step4() {
  local headed_flag="--headed"; [ "$HEADED" = "false" ] && headed_flag=""
  echo "Command: npx playwright test tests/ui/01_login.spec.js --project=ui -g TC_UI_01 $headed_flag"
  SLOW_MO=300 npx playwright test tests/ui/01_login.spec.js --project=ui -g "TC_UI_01" $headed_flag
}

step5() {
  echo "Data sets in testdata/ui/loginData.json:"
  node -e "const d=require('./testdata/ui/loginData.json');[...d.validUsers,...d.invalidUsers].forEach(u=>console.log('  -',u.id,'|',u.username,'|',u.scenario||'valid user'))"
  echo
  npx playwright test tests/ui/01_login.spec.js --project=ui
}

step6() {
  echo "Page classes: $(ls pages | tr '\n' ' ')"
  echo
  npx playwright test tests/ui/03_searchHotel.spec.js tests/ui/04_bookHotel.spec.js --project=ui
}

step7() {
  npx playwright test tests/ui/02_navigation.spec.js tests/ui/05_session.spec.js --project=ui
}

step8() {
  npx playwright test --project=api
}

step9() {
  npx playwright test
}

step10() {
  npx allure generate allure-results || return 1
  mkdir -p report && cp allure-report/index.html report/Allure-Report.html
  echo "Report: $PROJECT_DIR/report/Allure-Report.html"
  [ "$NO_OPEN" = "true" ] || open report/Allure-Report.html
}

step11() {
  docker_ready || { echo "${Y}Docker is not running - skipped. Start it with: open -a Docker${N}"; return 99; }
  docker build -t adactin-playwright . || return 1
  mkdir -p docs/jenkins-screenshots
  docker run --rm --ipc=host adactin-playwright 2>&1 | tee docs/jenkins-screenshots/docker-run.log
  return "${PIPESTATUS[0]}"
}

step12() {
  docker_ready || { echo "${Y}Docker is not running - skipped.${N}"; return 99; }
  echo "Jenkins job repo: $REPO_URL"
  REPO_URL="$REPO_URL" docker compose -f ci/jenkins/docker-compose.yml up -d --build || return 1
  bash scripts/jenkins-build.sh all
  local rc=$?
  node scripts/jenkins-screenshots.mjs
  echo "Jenkins: http://localhost:8080  (admin / admin123)   Screenshots: docs/jenkins-screenshots/"
  echo "Stop Jenkins later with:  REPO_URL=x npm run jenkins:down"
  return $rc
}

step13() {
  local parent; parent="$(dirname "$PROJECT_DIR")"
  local folder; folder="$(basename "$PROJECT_DIR")"
  rm -f "$parent/$ZIP_NAME"
  (cd "$parent" && zip -r -q "$ZIP_NAME" "$folder" \
      -x "*/node_modules/*" "*/test-results/*" "*/.git/*" "*/allure-results/*" "*/playwright-report/*")
  ls -lh "$parent/$ZIP_NAME"
  echo "Upload this file to Google Classroom: $parent/$ZIP_NAME"
}

run_step() {
  local n=$1
  banner "$n" "${TITLES[$n]}" "${DESCS[$n]}"
  if ! pause_if_demo; then record "$n" "${TITLES[$n]}" 99 0; return; fi
  local start=$SECONDS
  "step$n"
  local rc=$?
  record "$n" "${TITLES[$n]}" "$rc" $((SECONDS - start))
}

# ---------------- choose what to run ----------------
MODE="all"
STEPS=()
case "${1:-}" in
  list)
    for i in $(seq 1 13); do echo "  $i. ${TITLES[$i]}"; done; exit 0 ;;
  demo)  MODE="demo";  STEPS=(1 2 3 4 5 6 7 8 9 10 11 12 13) ;;
  quick) STEPS=(1 2 3 9 10 11 12 13) ;;
  "")    STEPS=(1 2 3 4 5 6 7 8 9 10 11 12 13) ;;
  *)     STEPS=("$@") ;;
esac

TOTAL_START=$SECONDS
for s in "${STEPS[@]}"; do
  if [[ "$s" =~ ^([1-9]|1[0-3])$ ]]; then run_step "$s"; else echo "${R}Unknown step '$s' (use 1-13, demo, quick or list)${N}"; fi
done

# ---------------- summary ----------------
echo
echo "${C}=====================================================================${N}"
echo "${B} SUMMARY  (total $((SECONDS - TOTAL_START))s)${N}"
echo "${C}=====================================================================${N}"
for r in "${RESULTS[@]}"; do echo "  $r"; done
echo
echo "  Logs:        logs/execution.log"
echo "  Screenshots: screenshots/   (failures: FAILED_*.png)"
echo "  Report:      report/Allure-Report.html"
