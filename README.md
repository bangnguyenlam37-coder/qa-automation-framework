# QA Automation Framework

A shared QA automation template (web + mobile Android) built with
TypeScript, Playwright, Cucumber, and Appium/WebdriverIO — written so a
manual QA team can learn to write and run automated regression tests
themselves, integrated into the team's existing Staging → UAT → Beta
testing process.

## Prerequisites

See [docs/environment-setup.md](docs/environment-setup.md) before running
anything — it walks through installing Node.js, Git, Android Studio, and
Appium from scratch.

## Quick start

```bash
npm install
npx playwright install --with-deps chromium
npm run test:web
npm run test:mobile
```

(`test:mobile` requires an Android emulator already running — see the
environment setup doc.)

## Learn more

- [docs/qa-process.md](docs/qa-process.md) — the full QA process and how
  automation fits into it.
- [docs/getting-started-qa.md](docs/getting-started-qa.md) — the learning
  path for QA new to automation.
- [Full design spec](docs/superpowers/specs/2026-11-22-qa-automation-framework-design.md)
  — the complete goals, constraints, and technical decisions behind this
  repo.
