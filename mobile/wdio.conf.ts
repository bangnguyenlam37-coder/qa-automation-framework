import path from 'node:path'
import type {} from '@wdio/types'

export const config: WebdriverIO.Config = {
  runner: 'local',
  // WDIO's own `specs` resolves relative globs against this config file's
  // directory (mobile/) — but `cucumberOpts.require`/`paths` below are
  // resolved by @cucumber/cucumber's own engine relative to process.cwd()
  // (repo root, since `npm run` always runs from there). Two different
  // base directories for the same-looking glob strings; verified by
  // re-running the suite after getting either one wrong.
  specs: ['./features/**/*.feature'],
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
    require: ['./mobile/step-definitions/**/*.ts'],
    paths: ['./mobile/features/**/*.feature'],
    timeout: 60000,
  },
}
