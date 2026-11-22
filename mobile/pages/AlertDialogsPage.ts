import { $ } from '@wdio/globals'

export class AlertDialogsPage {
  private async dismissIfPresent(selector: string, timeout = 3000): Promise<void> {
    const element = $(selector)
    const isPresent = await element.waitForDisplayed({ timeout }).catch(() => false)
    if (isPresent) {
      await element.click()
    }
  }

  private async dismissFirstRunInterstitials(): Promise<void> {
    // Fresh installs of this legacy app show two one-time screens before the
    // main list: a permission-review screen (autoGrantPermissions doesn't
    // suppress it) and a "deprecated target SDK" warning.
    await this.dismissIfPresent(
      'android=new UiSelector().resourceId("com.android.permissioncontroller:id/continue_button")'
    )
    await this.dismissIfPresent('android=new UiSelector().resourceId("android:id/button1")')
  }

  async openAlertDialogs(): Promise<void> {
    await this.dismissFirstRunInterstitials()
    const appItem = await $('android=new UiSelector().textContains("App")')
    await appItem.click()
    const alertDialogsItem = await $('android=new UiSelector().textContains("Alert Dialogs")')
    await alertDialogsItem.click()
  }

  async triggerConfirmDialog(): Promise<void> {
    const item = await $('android=new UiSelector().textContains("OK Cancel")')
    await item.click()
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
    const okButton = await $('android=new UiSelector().resourceId("android:id/button1")')
    await okButton.click()
  }
}
