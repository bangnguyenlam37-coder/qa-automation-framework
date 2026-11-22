import { Given, When, Then } from '@cucumber/cucumber'
import assert from 'node:assert/strict'
import { AlertDialogsPage } from '../pages/AlertDialogsPage'

Given('tôi mở màn hình {string} trong ApiDemos', async function (_screenName: string) {
  const page = new AlertDialogsPage()
  await page.openAlertDialogs()
})

When('tôi chọn mục kích hoạt hộp thoại xác nhận có nút OK và Cancel', async function () {
  const page = new AlertDialogsPage()
  await page.triggerConfirmDialog()
})

Then('hộp thoại xác nhận được hiển thị', async function () {
  const page = new AlertDialogsPage()
  assert.ok(await page.isDialogVisible())
})

When('tôi nhấn OK để đóng hộp thoại', async function () {
  const page = new AlertDialogsPage()
  await page.confirmDialog()
})

Then('hộp thoại không còn hiển thị', async function () {
  const page = new AlertDialogsPage()
  assert.ok(!(await page.isDialogVisible()))
})
