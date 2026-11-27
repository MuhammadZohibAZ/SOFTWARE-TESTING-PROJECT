// =====================================================================
// JENKINSFILE  (Declarative Pipeline)
//
// Flow:  Checkout (GitHub) -> Build Docker image -> Run UI + API tests
//        in container -> Copy results out -> Publish Allure report ->
//        Archive screenshots, logs, Playwright HTML report
//
// Triggers: on code push (GitHub webhook or SCM polling) + nightly.
//
// Jenkins needs: Docker installed on the agent, plugins:
//   Pipeline, Git, GitHub, Allure Jenkins Plugin, (Timestamper)
//   + Allure Commandline tool configured in "Tools" with name: allure
// =====================================================================
pipeline {
    agent any

    // ----------------- WHEN TO RUN -----------------
    triggers {
        githubPush()               // run on every push (needs GitHub webhook)
        pollSCM('H/5 * * * *')     // fallback: check GitHub every 5 min for new commits
        cron('H 2 * * *')          // nightly regression run around 02:00
    }

    options {
        timestamps()
        timeout(time: 30, unit: 'MINUTES')
        buildDiscarder(logRotator(numToKeepStr: '15'))
        disableConcurrentBuilds()
    }

    parameters {
        choice(name: 'SUITE', choices: ['all', 'ui', 'api', 'smoke'], description: 'Which tests to run')
    }

    environment {
        IMAGE_NAME     = "adactin-playwright:${env.BUILD_NUMBER}"
        CONTAINER_NAME = "adactin-tests-${env.BUILD_NUMBER}"
    }

    stages {
        stage('Checkout') {
            steps {
                // Pulls the code from the repository configured in the job (GitHub)
                checkout scm
                sh 'git log -1 --oneline'
            }
        }

        stage('Build Docker Image') {
            steps {
                sh 'docker --version'
                sh 'docker build -t $IMAGE_NAME .'
            }
        }

        stage('Run UI + API Tests in Docker') {
            steps {
                script {
                    def cmd = [
                        all  : 'npx playwright test',
                        ui   : 'npx playwright test --project=ui',
                        api  : 'npx playwright test --project=api',
                        smoke: 'npx playwright test --grep @smoke'
                    ][params.SUITE ?: 'all']

                    // returnStatus -> a failing test does NOT stop the pipeline;
                    // we still want to collect and publish the report.
                    def exitCode = sh(
                        returnStatus: true,
                        script: "docker run --name ${CONTAINER_NAME} --ipc=host ${IMAGE_NAME} ${cmd}"
                    )

                    // Copy results OUT of the container (works even when Jenkins
                    // itself runs inside Docker, unlike volume mounts)
                    sh """
                        rm -rf allure-results screenshots logs playwright-report test-results
                        docker cp ${CONTAINER_NAME}:/app/allure-results    ./allure-results    || true
                        docker cp ${CONTAINER_NAME}:/app/screenshots       ./screenshots       || true
                        docker cp ${CONTAINER_NAME}:/app/logs              ./logs              || true
                        docker cp ${CONTAINER_NAME}:/app/playwright-report ./playwright-report || true
                        docker cp ${CONTAINER_NAME}:/app/test-results      ./test-results      || true
                    """

                    if (exitCode != 0) {
                        currentBuild.result = 'UNSTABLE'   // yellow = tests failed
                        echo "Some tests failed (exit code ${exitCode})"
                    }
                }
            }
        }
    }

    post {
        always {
            // 1) Allure report (summary, pass/fail, screenshots, time, logs)
            allure includeProperties: false, jdk: '', results: [[path: 'allure-results']]

            // 2) Archive artifacts downloadable from the build page
            archiveArtifacts artifacts: 'screenshots/**, logs/**, playwright-report/**, test-results/**',
                             allowEmptyArchive: true, fingerprint: false

            // 3) Clean up container + image so the agent does not fill up
            sh "docker rm -f ${CONTAINER_NAME} || true"
            sh "docker rmi ${IMAGE_NAME} || true"
        }
        success  { echo 'All UI + API tests passed' }
        unstable { echo 'Pipeline finished with test failures - see Allure report' }
        failure  { echo 'Pipeline failed (build/infrastructure problem)' }
    }
}
