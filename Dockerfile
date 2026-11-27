# =====================================================================
# DOCKERFILE - runs the whole framework (UI + API) inside a container
#
# Base image: official Microsoft Playwright image. It already contains
# Node.js, Chromium/Firefox/WebKit and every Linux library browsers need.
# The tag MUST match the @playwright/test version in package.json (1.65.1).
# =====================================================================
FROM mcr.microsoft.com/playwright:v1.65.1-noble

# Folder inside the container where the project lives
WORKDIR /app

# CI=true  -> retries=1, forbidOnly in playwright.config.js
# QUIET_LOGS -> keep container console short (logs still go to logs/)
ENV CI=true \
    HEADLESS=true \
    QUIET_LOGS=true

# 1) Copy ONLY package files first, then install.
#    Docker caches this layer, so dependencies are re-installed only
#    when package.json / package-lock.json change (faster builds).
COPY package.json package-lock.json ./
RUN npm ci

# 2) Copy the rest of the framework (see .dockerignore for exclusions)
COPY . .

# 3) Default command: run ALL tests (ui + api projects).
#    Results are written to /app/allure-results, /app/screenshots,
#    /app/logs, /app/playwright-report  (Jenkins copies them out).
CMD ["npx", "playwright", "test"]
