# Everything from the Terminal: step by step

Copy and paste each block **in order** into Terminal. Lines starting with `#` are comments.
These commands are for an **Intel Mac** (x86_64).

> **Shortcut:** once Docker and GitHub are set up (Steps 1 and 4), `./run-all.sh` runs Steps 2, 3, 5, 6, 7 and 8 for you in one go. Use `./run-all.sh demo` to pause between steps.

---

## Step 0: Go to the project
```bash
cd "/Users/mac/Desktop/SOFTWARE TESTING/FINAL PROJECT"
```
> Every later step assumes you are in this folder.

---

## Step 1: Install Docker Desktop (about 10 min)
```bash
# download the installer (~500 MB)
curl -L -o ~/Downloads/Docker.dmg https://desktop.docker.com/mac/main/amd64/Docker.dmg

# install from the command line (asks for your Mac password)
sudo hdiutil attach ~/Downloads/Docker.dmg
sudo /Volumes/Docker/Docker.app/Contents/MacOS/install --accept-license --user="$USER"
sudo hdiutil detach /Volumes/Docker

# start Docker and wait until it is ready
open -a Docker
until docker info >/dev/null 2>&1; do echo "waiting for Docker..."; sleep 5; done
docker --version
```
> If a Docker window opens asking you to sign in, click **Skip**. No account is needed.

---

## Step 2: Run the tests locally (2 min)
```bash
npm install
npx playwright install chromium
npm test
npm run allure:generate && npm run allure:open
```
> Expected result: **20 passed** and the Allure report opens. Press `Ctrl + C` to stop the report server.

---

## Step 3: Run the tests inside Docker (5–10 min the first time)
```bash
docker build -t adactin-playwright .
docker run --rm --ipc=host adactin-playwright 2>&1 | tee docs/jenkins-screenshots/docker-run.log
```
> Expected result: **20 passed**. The output is saved to a log file, and Step 7 turns it into a screenshot.

---

## Step 4: Put the code on GitHub (5 min)

### 4a. Install the GitHub CLI (`gh`)
```bash
curl -L -o /tmp/gh.zip https://github.com/cli/cli/releases/download/v2.106.0/gh_2.106.0_macOS_amd64.zip
unzip -o -q /tmp/gh.zip -d /tmp
mkdir -p ~/bin && cp /tmp/gh_2.106.0_macOS_amd64/bin/gh ~/bin/
echo 'export PATH="$HOME/bin:$PATH"' >> ~/.zshrc && export PATH="$HOME/bin:$PATH"
gh --version
```

### 4b. Log in to GitHub (one time)
```bash
gh auth login
```
Answer the prompts like this: **GitHub.com**, then **HTTPS**, then **Yes**, then **Login with a web browser**. Copy the 8-character code it shows, press Enter, and paste the code on the page that opens.

### 4c. Create the repo and push
```bash
git config --global user.name  "Muhammad Zohib"
git config --global user.email "YOUR_GITHUB_EMAIL"   # the email of your GitHub account

git init
git add .
git commit -m "Playwright UI + API automation framework (POM, JSON, Allure, Docker, Jenkins)"
git branch -M main
gh repo create adactin-playwright-framework --public --source=. --remote=origin --push
```
> To check it worked, run `gh repo view --web`.

---

## Step 5: Start Jenkins, fully configured (5–10 min the first time)
```bash
export REPO_URL="https://github.com/MuhammadZohibAZ/SOFTWARE-TESTING-PROJECT.git"
echo $REPO_URL

npm run jenkins:up
```
This starts Jenkins and sets it up automatically:
- the setup wizard is skipped,
- an admin user is created (**admin** / **admin123**),
- the Allure tool and plugins are installed,
- a pipeline job called **adactin-playwright** is created and pointed at your GitHub repo.

---

## Step 6: Run the Jenkins pipeline from the terminal (5–10 min)
```bash
npm run jenkins:build
```
> The console output streams live. The build finishes with **20 passed**, then the Allure report is published and the artifacts are archived.
> To run only some tests: `bash scripts/jenkins-build.sh api` (or `ui` or `smoke`).

---

## Step 7: Take all the screenshots automatically
```bash
npm run jenkins:screenshots
ls docs/jenkins-screenshots
```
This creates the following files:

| File | Shows |
|---|---|
| `00_docker_run_terminal.png` | Tests passing inside Docker |
| `01_pipeline_stage_view.png` | All pipeline stages green |
| `02_console_output.png` | Jenkins console with 20 passed |
| `03_allure_overview.png` | Allure report in Jenkins at 100% |
| `04_allure_suites.png` | The suites and one test opened |
| `05_build_summary_artifacts.png` | The build page with artifacts |
| `06_archived_artifacts.png` | Archived screenshots and logs |
| `07_job_configuration_triggers.png` | The job configuration (triggers) |

> To open a screenshot: `open docs/jenkins-screenshots/01_pipeline_stage_view.png`

Commit the screenshots to GitHub:
```bash
git add docs/jenkins-screenshots && git commit -m "Add Jenkins pipeline screenshots" && git push
```

---

## Step 8: Refresh the report and create the submission zip
```bash
npm test
npm run allure:generate && cp allure-report/index.html report/Allure-Report.html
cd ..
zip -r 23K-0602_Final_Project.zip "FINAL PROJECT" -x "*/node_modules/*" "*/test-results/*" "*/.git/*"
ls -lh 23K-0602_Final_Project.zip
open .
```
> Finder opens this folder. Upload `23K-0602_Final_Project.zip` to Google Classroom.

---

## Step 9: Stop Jenkins when you are done
```bash
cd "/Users/mac/Desktop/SOFTWARE TESTING/FINAL PROJECT"
REPO_URL=x npm run jenkins:down
```
> To start it again later, run Step 5. Your build history is kept.

---

## If something fails

| Problem | Command or fix |
|---|---|
| Jenkins won't start | `npm run jenkins:logs` and read the last lines |
| `Set REPO_URL...` error | Run the `export REPO_URL=...` line from Step 5 again |
| The build can't clone the repo | Check the repo is **public**: `gh repo edit --visibility public --accept-visibility-change-consequences` |
| `docker: command not found` | Run `open -a Docker`, wait 1 minute, and try again |
| `permission denied ... docker.sock` | `REPO_URL=$REPO_URL docker compose -f ci/jenkins/docker-compose.yml up -d --build --force-recreate` |
| The Allure page in Jenkins is empty | The tool may not have registered. In the browser, open Manage Jenkins → Tools → Allure Commandline → Add, name it `allure`, set the installation directory to `/opt/allure`, then rerun Step 6 |
| You need the Jenkins UI | `open http://localhost:8080` (admin / admin123) |
| You want to start Jenkins completely fresh | `REPO_URL=x docker compose -f ci/jenkins/docker-compose.yml down -v`, then Step 5 |
