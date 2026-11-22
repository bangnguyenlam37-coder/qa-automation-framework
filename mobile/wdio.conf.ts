import path from 'node:path'
import '@wdio/types'

export const config: WebdriverIO.Config = {
  runner: 'local',
  specs: ['./mobile/features/**/*.feature'],
  maxInstances: 1,
  capabilities: [
    {
      platformName: 'Android',
      'appium:automationName': 'UiAutomator2',
      'appium:deviceName': 'Android Emulator',
      'appium:app': path.join(process.cwd(), 'mobile/apps/ApiDemos-debug.apk'),
      'appium:appPackage': 'io.appium.android.apis',
      'appium:appActivity': '.ApiDemos',
    },
  ],
  logLevel: 'warn',
  framework: 'cucumber',
  services: ['appium'],
  reporters: ['spec', ['junit', { outputDir: 'reports/mobile' }]],
  cucumberOpts: {
    require: ['./mobile/step-definitions/**/*.ts'],
    requireModule: ['ts-node/register'],
    paths: ['./mobile/features/**/*.feature'],
  },
}
