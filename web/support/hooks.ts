import { Before, After } from '@cucumber/cucumber'
import { chromium, Browser } from 'playwright'
import { CustomWorld } from './world'

let browser: Browser

Before(async function (this: CustomWorld) {
  browser = await chromium.launch({ headless: true })
  this.page = await browser.newPage()
})

After(async function () {
  await browser.close()
})
