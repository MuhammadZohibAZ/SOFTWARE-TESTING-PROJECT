#!/usr/bin/env bash
# =====================================================================
# Triggers the Jenkins pipeline from the terminal and streams the
# console output live, then waits until the build finishes.
#   Usage: bash scripts/jenkins-build.sh [all|ui|api|smoke]
# =====================================================================
set -euo pipefail
SUITE="${1:-all}"

echo "Waiting for Jenkins to be ready on http://localhost:8080 ..."
until [ "$(curl -s -o /dev/null -w '%{http_code}' http://localhost:8080/login)" = "200" ]; do sleep 5; done
echo "Jenkins is up. Starting job 'adactin-playwright' with SUITE=$SUITE"

docker exec jenkins bash -c '
  curl -sf -o /tmp/jenkins-cli.jar http://localhost:8080/jnlpJars/jenkins-cli.jar &&
  java -jar /tmp/jenkins-cli.jar -s http://localhost:8080/ \
       -auth "$JENKINS_ADMIN_ID:$JENKINS_ADMIN_PASSWORD" \
       build adactin-playwright -p SUITE='"$SUITE"' -s -v
'
