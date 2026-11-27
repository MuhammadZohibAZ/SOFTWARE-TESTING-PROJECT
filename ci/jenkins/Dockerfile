# =====================================================================
# LOCAL JENKINS SERVER IMAGE - fully pre-configured, no browser setup
#
# - Jenkins LTS (Java 17)
# - Docker CLI       -> pipeline can run `docker build` / `docker run`
# - Allure 2 CLI     -> used by the Allure Jenkins plugin
# - Plugins          -> everything the Jenkinsfile needs
# - Setup wizard OFF -> admin user, Allure tool and the pipeline job are
#                       created automatically from casc.yaml (Configuration
#                       as Code) + init.groovy.d/allure-tool.groovy
# =====================================================================
FROM jenkins/jenkins:lts-jdk17

USER root

# Docker CLI only (no daemon) - talks to the host Docker through docker.sock
COPY --from=docker:27-cli /usr/local/bin/docker /usr/local/bin/docker

# Allure 2 command line (for the Allure report inside Jenkins)
ARG ALLURE_VERSION=2.46.2
RUN curl -fsSL -o /tmp/allure.tgz \
      https://github.com/allure-framework/allure2/releases/download/${ALLURE_VERSION}/allure-${ALLURE_VERSION}.tgz \
 && tar -xzf /tmp/allure.tgz -C /opt \
 && ln -s /opt/allure-${ALLURE_VERSION} /opt/allure \
 && rm /tmp/allure.tgz

# Plugins
RUN jenkins-plugin-cli --plugins \
    workflow-aggregator \
    pipeline-stage-view \
    git \
    github \
    timestamper \
    allure-jenkins-plugin \
    configuration-as-code \
    job-dsl

# Skip the browser setup wizard and load our configuration
ENV JAVA_OPTS="-Djenkins.install.runSetupWizard=false" \
    CASC_JENKINS_CONFIG=/usr/share/jenkins/casc.yaml
COPY casc.yaml /usr/share/jenkins/casc.yaml
COPY init.groovy.d/ /usr/share/jenkins/ref/init.groovy.d/
