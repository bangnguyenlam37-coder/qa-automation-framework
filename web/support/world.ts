import { setWorldConstructor, World, IWorldOptions } from '@cucumber/cucumber'
import type { Page } from 'playwright'

export class CustomWorld extends World {
  page!: Page

  constructor(options: IWorldOptions) {
    super(options)
  }
}

setWorldConstructor(CustomWorld)
