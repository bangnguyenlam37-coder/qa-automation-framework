import { Given, When, Then } from '@cucumber/cucumber'
import assert from 'node:assert/strict'
import { CustomWorld } from '../support/world'
import { LoginPage } from '../pages/LoginPage'
import { InventoryPage } from '../pages/InventoryPage'

Given('tôi ở trang đăng nhập Sauce Demo', async function (this: CustomWorld) {
  const loginPage = new LoginPage(this.page)
  await loginPage.goto()
})

When(
  'tôi đăng nhập với tài khoản {string} và mật khẩu {string}',
  async function (this: CustomWorld, username: string, password: string) {
    const loginPage = new LoginPage(this.page)
    await loginPage.login(username, password)
  }
)

Then('tôi thấy trang danh sách sản phẩm', async function (this: CustomWorld) {
  const inventoryPage = new InventoryPage(this.page)
  assert.ok(await inventoryPage.isDisplayed())
})
