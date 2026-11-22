import type { Page } from 'playwright'

export class InventoryPage {
  constructor(private page: Page) {}

  async isDisplayed(): Promise<boolean> {
    return this.page.url().includes('inventory.html')
  }
}
