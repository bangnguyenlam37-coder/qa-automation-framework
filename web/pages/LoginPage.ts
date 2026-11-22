import type { Page } from 'playwright'
import { BASE_URL } from '../config'

export class LoginPage {
  constructor(private page: Page) {}

  async goto(): Promise<void> {
    await this.page.goto(BASE_URL)
  }

  async login(username: string, password: string): Promise<void> {
    await this.page.fill('#user-name', username)
    await this.page.fill('#password', password)
    await this.page.click('#login-button')
  }
}
