// Runs at Jenkins start-up: registers the Allure command line (installed
// in the image at /opt/allure) as a Global Tool named "allure".
// Wrapped in try/catch so Jenkins still starts if anything goes wrong.
import jenkins.model.Jenkins

try {
    def cls = Jenkins.instance.pluginManager.uberClassLoader
        .loadClass('ru.yandex.qatools.allure.jenkins.tools.AllureCommandlineInstallation')
    def descriptor = Jenkins.instance.getDescriptor(cls)
    def installation = cls.getConstructor(String, String, List).newInstance('allure', '/opt/allure', [])
    descriptor.setInstallations(installation)
    descriptor.save()
    println '[init] Allure commandline tool "allure" -> /opt/allure configured'
} catch (Throwable e) {
    println "[init] Could not configure Allure tool automatically: ${e}"
}
