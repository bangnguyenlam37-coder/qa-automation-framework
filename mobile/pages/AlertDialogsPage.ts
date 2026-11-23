import { $ } from '@wdio/globals'

const sleep = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms))

const MAIN_LIST_SELECTOR = 'android=new UiSelector().textContains("App")'
const PERMISSION_REVIEW_CONTINUE_SELECTOR =
  'android=new UiSelector().resourceId("com.android.permissioncontroller:id/continue_button")'
const DEPRECATED_SDK_OK_SELECTOR = 'android=new UiSelector().resourceId("android:id/button1")'

export class AlertDialogsPage {
  // Fresh installs of this legacy app show two one-time interstitial
  // screens — a permission-review screen (autoGrantPermissions doesn't
  // suppress it) and a "deprecated target SDK" warning — and neither is
  // guaranteed to show up at a fixed point in the flow: the SDK warning in
  // particular can appear *after* the main list has already rendered once
  // (confirmed via logcat: "Showing SDK deprecation warning" logs before
  // the main activity's own "Displayed" line). So every click in this page
  // object goes through this loop, which dismisses any interstitial first,
  // every pass, before trusting the target's own isDisplayed() check.
  private async waitAndClick(targetSelector: string, timeout = 20000): Promise<void> {
    const deadline = Date.now() + timeout
    while (Date.now() < deadline) {
      // Check interstitials BEFORE the target: UiAutomator2's isDisplayed()
      // only checks the accessibility tree's visibility bounds, not which
      // window currently has input focus. A modal system dialog (like the
      // SDK-deprecation warning) can sit on top of the real screen while
      // the underlying target still reports isDisplayed()===true — clicking
      // it then taps into the dialog, not the real element. Dismissing
      // whatever interstitial is actually focused first avoids that.
      if (targetSelector !== PERMISSION_REVIEW_CONTINUE_SELECTOR) {
        const continueButton = $(PERMISSION_REVIEW_CONTINUE_SELECTOR)
        if (await continueButton.isDisplayed().catch(() => false)) {
          await continueButton.click()
          continue
        }
      }
      if (targetSelector !== DEPRECATED_SDK_OK_SELECTOR) {
        const sdkWarningOk = $(DEPRECATED_SDK_OK_SELECTOR)
        if (await sdkWarningOk.isDisplayed().catch(() => false)) {
          await sdkWarningOk.click()
          continue
        }
      }
      const target = $(targetSelector)
      if (await target.isDisplayed().catch(() => false)) {
        await target.click()
        return
      }
      await sleep(500)
    }
    throw new Error(`Element ("${targetSelector}") never appeared within ${timeout}ms`)
  }

  async openAlertDialogs(): Promise<void> {
    await this.waitAndClick(MAIN_LIST_SELECTOR)
    await this.waitAndClick('android=new UiSelector().textContains("Alert Dialogs")')
  }

  async triggerConfirmDialog(): Promise<void> {
    await this.waitAndClick('android=new UiSelector().textContains("OK Cancel")')
  }

  async isDialogVisible(): Promise<boolean> {
    const dialogMessage = await $('android=new UiSelector().resourceId("android:id/alertTitle")')
    return dialogMessage.waitForDisplayed({ timeout: 5000 }).catch(() => false)
  }

  async isDialogGone(): Promise<boolean> {
    const dialogMessage = await $('android=new UiSelector().resourceId("android:id/alertTitle")')
    return dialogMessage.waitForDisplayed({ timeout: 5000, reverse: true }).catch(() => false)
  }

  async confirmDialog(): Promise<void> {
    await this.waitAndClick('android=new UiSelector().resourceId("android:id/button1")')
  }
}
