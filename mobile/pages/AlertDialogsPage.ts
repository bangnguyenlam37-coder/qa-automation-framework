import { $ } from '@wdio/globals'

export class AlertDialogsPage {
  async openAlertDialogs(): Promise<void> {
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
    const dialogMessage = await $('android=new UiSelector().resourceId("android:id/message")')
    return dialogMessage.waitForDisplayed({ timeout: 5000 }).catch(() => false)
  }

  async isDialogGone(): Promise<boolean> {
    const dialogMessage = await $('android=new UiSelector().resourceId("android:id/message")')
    return dialogMessage.waitForDisplayed({ timeout: 5000, reverse: true }).catch(() => false)
  }

  async confirmDialog(): Promise<void> {
    const okButton = await $('android=new UiSelector().resourceId("android:id/button1")')
    await okButton.click()
  }
}
