import path from 'node:path'
import type {} from '@wdio/types'

export const config: WebdriverIO.Config = {
  runner: 'local',
  specs: [path.join(process.cwd(), 'mobile/features/**/*.feature')],
  maxInstances: 1,
  capabilities: [
    {
      platformName: 'Android',
      'appium:automationName': 'UiAutomator2',
      'appium:deviceName': 'Android Emulator',
      'appium:app': path.join(process.cwd(), 'mobile/apps/ApiDemos-debug.apk'),
      'appium:appPackage': 'io.appium.android.apis',
      'appium:appActivity': '.ApiDemos',
      'appium:autoGrantPermissions': true,
    },
  ],
  logLevel: 'warn',
  waitforTimeout: 15000,
  framework: 'cucumber',
  services: ['appium'],
  reporters: ['spec', ['junit', { outputDir: 'reports/mobile' }]],
  cucumberOpts: {
    require: [path.join(process.cwd(), 'mobile/step-definitions/**/*.ts')],
    paths: [path.join(process.cwd(), 'mobile/features/**/*.feature')],
    timeout: 30000,
  },
}
