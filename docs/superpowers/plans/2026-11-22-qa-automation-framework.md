# QA Automation Framework Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a runnable TypeScript QA automation repo (Playwright+Cucumber for web, Appium+WebdriverIO+Cucumber for Android) with GitHub Actions CI and onboarding docs, so a non-coding QA team can run, write, and "graduate" Gherkin regression tests into a shared suite reused across Staging/UAT/Beta.

**Architecture:** One repo with independent `web/` and `mobile/` BDD suites (no shared runtime code between them), each with its own GitHub Actions workflow, driven by a shared root `package.json`/`tsconfig.json`. Demo targets (saucedemo.com for web, a bundled open-source Android APK for mobile) prove the framework end-to-end before any real project app is wired in.

**Tech Stack:** TypeScript, Node.js (LTS), npm; `@cucumber/cucumber` + `playwright` (web); `@wdio/cli` + `@wdio/cucumber-framework` + `@wdio/appium-service` + `appium` + `appium-uiautomator2-driver` (mobile); GitHub Actions (`ubuntu-latest`, `reactivecircus/android-emulator-runner` for the mobile job).

**Spec:** `docs/superpowers/specs/2026-11-22-qa-automation-framework-design.md`

## Global Constraints

- Toàn bộ framework viết bằng TypeScript (web lẫn mobile).
- Package manager: npm. `package.json` phải khai báo `"engines": { "node": ">=22.0.0" }` để tránh xung đột dependency giữa Playwright và WebdriverIO/Appium trên Node cũ/EOL.
- Mobile: chỉ Android (driver `UiAutomator2`) ở lần bàn giao này; cấu trúc feature file / step definitions phải tách theo platform để sau này thêm iOS (driver `XCUITest`) không cần đổi layout.
- CI: chỉ GitHub Actions, repo **public** (miễn phí phút chạy) — không dùng device farm/cloud trả phí.
- Google Sheet (test case + bug) và Jira (task) vẫn là nguồn dữ liệu chính — không đồng bộ tự động; liên kết chéo chỉ qua comment ID (`# TC-xxx`) ở đầu file `.feature`.
- Phạm vi lần bàn giao này: chỉ demo (saucedemo.com cho web; một APK mã nguồn mở cho mobile) — chưa gắn app thật của dự án nào.
- PR "tốt nghiệp" test case lên automation: **tester tự review** (chưa có vai trò SDET/QA-lead riêng).
- Tài liệu (`docs/`) phải viết cho người **chưa từng dùng terminal/Git/Node.js** — không giả định kiến thức có sẵn.

## Review Focus

1. QA máy cá nhân không đủ cấu hình (RAM/ảo hoá) để chạy Android emulator — `environment-setup.md` phải có bước *kiểm tra* cấu hình trước khi hướng dẫn cài, không chỉ liệt kê yêu cầu tối thiểu.
2. Tester lần đầu dùng Git thử thực hiện PR "tốt nghiệp" và bị kẹt ở lệnh git cơ bản — `getting-started-qa.md` phải liệt kê chính xác từng lệnh git cần gõ, không giả định đã biết `branch`/`commit`/`push`/mở PR là gì.
3. Android emulator trong CI bị treo/chạy quá lâu (lỗi phổ biến với emulator trên CI) — `mobile-tests.yml` phải có `timeout-minutes` ở cấp job để job fail rõ ràng thay vì treo vô thời hạn.
4. Playwright và WebdriverIO/Appium cùng một repo có thể kéo theo xung đột phiên bản Node — `package.json` phải khai báo `engines.node` cụ thể (xem Global Constraints).
5. Một step definition được viết khi tính năng còn thay đổi liên tục sẽ gãy ngay sau khi merge — `test-case-mapping.md` phải nêu tiêu chí ổn định bằng một con số cụ thể (3 vòng test thủ công không đổi bước), không chỉ mô tả chung chung.

---

### Task 1: Repo scaffolding + shared TypeScript tooling

**Files:**
- Create: `package.json`
- Create: `tsconfig.json`
- Create: `.gitignore`
- Create: `README.md` (stub — filled in fully by Task 6)

**Interfaces:**
- Produces: root `package.json` with `scripts` object (empty, later tasks each add one script) and `"engines": { "node": ">=22.0.0" }`; root `tsconfig.json` with `compilerOptions: { target: "ES2022", module: "CommonJS", moduleResolution: "node", strict: true, esModuleInterop: true, skipLibCheck: true }` and `include: ["web/**/*.ts", "mobile/**/*.ts"]`.

- [ ] **Step 1: Write `package.json`**

`name: "qa-automation-framework"`, `private: true`, `version: "0.1.0"`, empty `scripts: {}`, `"engines": { "node": ">=22.0.0" }`, `devDependencies: { "typescript": "^5" }`.

- [ ] **Step 2: Write `tsconfig.json`**

Exact `compilerOptions` as listed in Interfaces above.

- [ ] **Step 3: Write `.gitignore`**

Must ignore: `node_modules/`, `reports/`, `test-results/`, `*.log`, `.env`.

- [ ] **Step 4: Install and verify toolchain**

Run: `npm install`
Expected: exits 0, creates `node_modules/` and `package-lock.json`.

Run: `npx tsc --noEmit`
Expected: exits 0 (no `.ts` files yet, so trivially succeeds — this just proves the TypeScript toolchain itself is wired correctly).

- [ ] **Step 5: Write `README.md` stub**

One paragraph: this repo is a shared QA automation template (web + mobile Android), link to the spec at `docs/superpowers/specs/2026-11-22-qa-automation-framework-design.md`. Mark `<!-- TODO: filled in Task 6 -->` at the bottom.

- [ ] **Step 6: Commit**

```bash
git add package.json tsconfig.json .gitignore README.md package-lock.json
git commit -m "chore: scaffold repo and TypeScript tooling"
```

---

### Task 2: Web automation — Playwright + Cucumber demo (saucedemo.com)

**Files:**
- Create: `cucumber.cjs`
- Create: `web/config.ts`
- Create: `web/support/world.ts`
- Create: `web/support/hooks.ts`
- Create: `web/pages/LoginPage.ts`
- Create: `web/pages/InventoryPage.ts`
- Create: `web/features/login.feature`
- Create: `web/step-definitions/login.steps.ts`
- Modify: `package.json` (add `test:web` script + devDependencies)
- Test: `web/features/login.feature` (the Gherkin scenario is the test)

**Interfaces:**
- Consumes: `tsconfig.json` compiler settings from Task 1.
- Produces:
  - `web/config.ts` exporting `BASE_URL: string` (the only place a web target URL may appear — spec anti-goal forbids hard-coding target URLs into page-object/logic code).
  - `CustomWorld` class (`web/support/world.ts`) extending Cucumber's `World`, exposing `page: import('playwright').Page`.
  - `LoginPage` class (`web/pages/LoginPage.ts`): `constructor(page: Page)`; `goto(): Promise<void>`; `login(username: string, password: string): Promise<void>`.
  - `InventoryPage` class (`web/pages/InventoryPage.ts`): `constructor(page: Page)`; `isDisplayed(): Promise<boolean>` (true when `page.url()` contains `inventory.html`).

- [ ] **Step 1: Write the feature file `web/features/login.feature`**

```gherkin
Feature: Đăng nhập Sauce Demo
  # TC-DEMO-001

  Scenario: Đăng nhập thành công với tài khoản chuẩn
    Given tôi ở trang đăng nhập Sauce Demo
    When tôi đăng nhập với tài khoản "standard_user" và mật khẩu "secret_sauce"
    Then tôi thấy trang danh sách sản phẩm
```

- [ ] **Step 2: Write `web/config.ts`**

```ts
export const BASE_URL = 'https://www.saucedemo.com'
```

- [ ] **Step 3: Write `cucumber.cjs` (root, auto-discovered by `cucumber-js`)**

```js
module.exports = {
  default: [
    '--require-module ts-node/register',
    '--require web/support/**/*.ts',
    '--require web/step-definitions/**/*.ts',
    '--format html:reports/web/cucumber-report.html',
    '--format summary',
    'web/features/**/*.feature',
  ].join(' '),
}
```

- [ ] **Step 4: Add devDependencies and script, then run to confirm RED**

Add devDependencies: `@cucumber/cucumber`, `playwright`, `ts-node`, `@types/node`.
Add script: `"test:web": "cucumber-js"`.

Run: `npm install && npx playwright install --with-deps chromium`
Run: `npm run test:web`
Expected: FAILS — Cucumber reports the 3 steps as "undefined" (no step definitions exist yet).

- [ ] **Step 5: Implement `web/support/world.ts`**

Export `CustomWorld` extending `@cucumber/cucumber`'s `World`, with a public `page!: Page` property (assigned in hooks). Register it with `setWorldConstructor(CustomWorld)`.

- [ ] **Step 6: Implement `web/support/hooks.ts`**

`Before` hook: launch `chromium.launch({ headless: true })`, create a new page, assign to `this.page`. `After` hook: close the browser launched in `Before`.

- [ ] **Step 7: Implement `web/pages/LoginPage.ts` and `web/pages/InventoryPage.ts`**

Exact signatures given in Interfaces above. `LoginPage.goto()` navigates to `BASE_URL` imported from `web/config.ts` (never a literal URL string). `LoginPage.login()` fills the username/password inputs and submits. `InventoryPage.isDisplayed()` checks `page.url().includes('inventory.html')`.

- [ ] **Step 8: Implement `web/step-definitions/login.steps.ts`**

Wire the 3 Gherkin steps to `LoginPage`/`InventoryPage`, constructing each page object from `this.page` (the `CustomWorld` instance). Use `node:assert/strict` for the `Then` assertion (`assert.ok(await inventoryPage.isDisplayed())`).

- [ ] **Step 9: Run test to verify it passes**

Run: `npm run test:web`
Expected: PASS — `1 scenario (1 passed)`, `3 steps (3 passed)`.

- [ ] **Step 10: Commit**

```bash
git add cucumber.cjs web/ package.json package-lock.json
git commit -m "feat: add Playwright+Cucumber web suite with saucedemo login demo"
```

---

### Task 3: Web CI workflow (GitHub Actions)

**Files:**
- Create: `.github/workflows/web-tests.yml`

**Interfaces:**
- Consumes: `npm run test:web` script from Task 2 (must run unmodified in CI).

- [ ] **Step 1: Write `.github/workflows/web-tests.yml`**

Requirements the file must satisfy:
- `on:` `push` and `pull_request` filtered to `paths: ['web/**', 'cucumber.cjs', 'package.json', '.github/workflows/web-tests.yml']`, plus `workflow_dispatch:`.
- One job, `runs-on: ubuntu-latest`.
- Steps, in order: `actions/checkout@v4` → `actions/setup-node@v4` (`node-version: '22'`) → `npm ci` → `npx playwright install --with-deps chromium` → `npm run test:web`.
- A final step using `actions/upload-artifact@v4` with `if: always()`, uploading `reports/web/`.

- [ ] **Step 2: Validate YAML syntax**

Run: `npx -y js-yaml .github/workflows/web-tests.yml`
Expected: prints the parsed structure, exits 0 (no parse error).

- [ ] **Step 3: Commit**

```bash
git add .github/workflows/web-tests.yml
git commit -m "ci: add GitHub Actions workflow for web tests"
```

---

### Task 4: Mobile automation — Appium + WebdriverIO + Cucumber demo (Android, ApiDemos APK)

**Precondition:** an Android emulator (AVD) is already running locally and Appium's UiAutomator2 driver is installed, per `docs/superpowers/specs/2026-11-22-qa-automation-framework-design.md` ("Giai đoạn 0"). If `docs/environment-setup.md` doesn't exist yet (Task 6 writes it), follow the spec's Giai đoạn 0 bullet points directly.

**Files:**
- Create: `mobile/apps/ApiDemos-debug.apk` (binary, downloaded — see Step 1)
- Create: `mobile/wdio.conf.ts`
- Create: `mobile/features/alert-dialog.feature`
- Create: `mobile/pages/AlertDialogsPage.ts`
- Create: `mobile/step-definitions/alert-dialog.steps.ts`
- Modify: `package.json` (add `test:mobile` script + devDependencies)

**Interfaces:**
- Consumes: `tsconfig.json` from Task 1; `ts-node` already installed by Task 2.
- Produces: `AlertDialogsPage` class (`mobile/pages/AlertDialogsPage.ts`): `constructor()` (no args — WebdriverIO's `browser` is a test-run global); `openAlertDialogs(): Promise<void>`; `triggerConfirmDialog(): Promise<void>`; `isDialogVisible(): Promise<boolean>`; `confirmDialog(): Promise<void>`.

- [ ] **Step 1: Obtain the demo APK**

Download `ApiDemos-debug.apk` from the Appium project's sample-code repository (`appium/appium`, path `sample-code/apps/ApiDemos-debug.apk`) and place it at `mobile/apps/ApiDemos-debug.apk`. If the executing environment has no internet access to GitHub, stop and ask the human to place the file at that exact path, then continue.

- [ ] **Step 2: Write `mobile/features/alert-dialog.feature`**

```gherkin
Feature: Alert Dialogs demo (ApiDemos)
  # TC-DEMO-002

  Scenario: Hiển thị và đóng được hộp thoại xác nhận
    Given tôi mở màn hình "Alert Dialogs" trong ApiDemos
    When tôi chọn mục kích hoạt hộp thoại xác nhận có nút OK và Cancel
    Then hộp thoại xác nhận được hiển thị
    When tôi nhấn OK để đóng hộp thoại
    Then hộp thoại không còn hiển thị
```

- [ ] **Step 3: Write `mobile/wdio.conf.ts`**

Requirements: `framework: 'cucumber'`; `cucumberOpts: { require: ['./mobile/step-definitions/**/*.ts'], requireModule: ['ts-node/register'], paths: ['./mobile/features/**/*.feature'] }`; `services: ['appium']`; one capability: `platformName: 'Android'`, `'appium:automationName': 'UiAutomator2'`, `'appium:deviceName': 'Android Emulator'`, `'appium:app': path.join(process.cwd(), 'mobile/apps/ApiDemos-debug.apk')`, `'appium:appPackage': 'io.appium.android.apis'`, `'appium:appActivity': '.ApiDemos'` (verify this package/activity pair with `aapt dump badging mobile/apps/ApiDemos-debug.apk` if the downloaded APK build differs); `reporters: ['spec', ['junit', { outputDir: 'reports/mobile' }]]`.

- [ ] **Step 4: Add devDependencies and script, then run to confirm RED**

Add devDependencies: `@wdio/cli`, `@wdio/cucumber-framework`, `@wdio/appium-service`, `@wdio/junit-reporter`, `@wdio/spec-reporter`, `appium`, `appium-uiautomator2-driver`, `webdriverio`.
Add script: `"test:mobile": "wdio run mobile/wdio.conf.ts"`.

Run: `npm install && npx appium driver install uiautomator2`
Run: `npm run test:mobile` (emulator already running, per Precondition)
Expected: FAILS — the 5 steps report as undefined.

- [ ] **Step 5: Implement `mobile/pages/AlertDialogsPage.ts`**

Open Appium Inspector against the running emulator with the app launched, and find the real accessibility-id/resource-id for: the "App" top-level list item, the "Alert Dialogs" item, the specific list item that triggers an OK/Cancel dialog, the dialog's message element, and the dialog's OK button. Use the global `browser` object (WebdriverIO's Cucumber integration injects it — no import needed) inside each method, with the exact selectors you found.

- [ ] **Step 6: Implement `mobile/step-definitions/alert-dialog.steps.ts`**

Wire the 5 Gherkin steps to `AlertDialogsPage` methods. Use `node:assert/strict` for both `Then` assertions (dialog visible, then not visible).

- [ ] **Step 7: Run test to verify it passes**

Run: `npm run test:mobile`
Expected: PASS — 1 scenario, 5 steps, all passed.

- [ ] **Step 8: Commit**

```bash
git add mobile/ package.json package-lock.json
git commit -m "feat: add Appium+WebdriverIO+Cucumber mobile suite with ApiDemos alert-dialog demo"
```

---

### Task 5: Mobile CI workflow (Android emulator in GitHub Actions)

**Files:**
- Create: `.github/workflows/mobile-tests.yml`

**Interfaces:**
- Consumes: `npm run test:mobile` script from Task 4 (must run unmodified in CI).

- [ ] **Step 1: Write `.github/workflows/mobile-tests.yml`**

Requirements the file must satisfy:
- `on:` `push` and `pull_request` filtered to `paths: ['mobile/**', 'package.json', '.github/workflows/mobile-tests.yml']`, plus `workflow_dispatch:`.
- One job, `runs-on: ubuntu-latest`, **`timeout-minutes: 30`** at job level (Review Focus #3).
- Steps, in order: `actions/checkout@v4` → `actions/setup-node@v4` (`node-version: '22'`) → `npm ci` → `npx appium driver install uiautomator2` → `reactivecircus/android-emulator-runner@v2` (inputs: `api-level: 30`, `target: google_apis`, `arch: x86_64`) whose `script:` input starts the Appium server in the background, waits for it to be reachable, then runs `npm run test:mobile`.
- A final step using `actions/upload-artifact@v4` with `if: always()`, uploading `reports/mobile/`.

- [ ] **Step 2: Validate YAML syntax**

Run: `npx -y js-yaml .github/workflows/mobile-tests.yml`
Expected: prints the parsed structure, exits 0 (no parse error).

- [ ] **Step 3: Commit**

```bash
git add .github/workflows/mobile-tests.yml
git commit -m "ci: add GitHub Actions workflow for mobile tests (Android emulator)"
```

---

### Task 6: QA process and onboarding documentation

**Files:**
- Create: `docs/qa-process.md`
- Create: `docs/environment-setup.md`
- Create: `docs/getting-started-qa.md`
- Create: `docs/test-case-mapping.md`
- Modify: `README.md` (replace the Task-1 stub)

**Interfaces:**
- Consumes: `npm run test:web` (Task 2) and `npm run test:mobile` (Task 4) script names — must be referenced by these exact names, not re-described differently.

- [ ] **Step 1: Write `docs/qa-process.md`**

Checklist it must satisfy (verify each is present after writing):
- [ ] The 9-stage table from the spec's "Phần 1: Quy trình QA tổng thể" (Nhận task → ... → Hoàn tất, đóng task), reproduced or referenced verbatim.
- [ ] The 5-step "Cơ chế tốt nghiệp lên automation" list, including that step 4 is currently **tester tự review**.
- [ ] A link to the spec file (`../superpowers/specs/2026-11-22-qa-automation-framework-design.md`).

- [ ] **Step 2: Write `docs/environment-setup.md` (Giai đoạn 0)**

Checklist it must satisfy, as numbered sections in this order:
- [ ] Hardware/virtualization **check** (not just a requirement statement) — e.g. on Windows: `systeminfo | findstr /i "Virtualization"`, with what "enabled" output looks like.
- [ ] Install Node.js LTS (>=22) + verify with `node -v`.
- [ ] Install Git + verify with `git --version`.
- [ ] Install a code editor (VS Code suggested, link only).
- [ ] Install Android Studio + SDK, create one AVD at API level 30 (matching Task 4/5's level).
- [ ] Install Appium + UiAutomator2 driver: `npm install -g appium && appium driver install uiautomator2` (or local via `npx`).
- [ ] Clone this repo, `npm install`, `npx playwright install --with-deps chromium`.
- [ ] End-to-end check: start the AVD, then run `npm run test:web` and `npm run test:mobile`, both must pass.

- [ ] **Step 3: Write `docs/getting-started-qa.md` (lộ trình học)**

Checklist it must satisfy:
- [ ] Giai đoạn 1–4 descriptions (from the spec's "Lộ trình học cho QA").
- [ ] The exact git commands for the "tốt nghiệp" workflow, in order: `git checkout -b <ten-nhanh>`, edit/add the `.feature` + step-definition files, `git add <files>`, `git commit -m "..."`, `git push -u origin <ten-nhanh>`, then open a pull request on GitHub.
- [ ] A self-review checklist to run before merging one's own PR (e.g.: scenario text matches the Google Sheet test case it's linked to; `npm run test:web`/`test:mobile` passes locally; no hardcoded secrets added).

- [ ] **Step 4: Write `docs/test-case-mapping.md`**

Checklist it must satisfy:
- [ ] ID convention: `TC-xxx` reserved for test cases imported from the team's Google Sheet; `TC-DEMO-00x` reserved for this framework's own demo scenarios (so the two never collide once a real project's test cases are added).
- [ ] The required header-comment convention in every `.feature` file (`# TC-xxx`, first line after `Feature:`).
- [ ] The exact "graduation" stability criterion: a test case must pass **3 consecutive manual test rounds with no change to its steps** before it may be written as Gherkin and submitted for graduation (adjustable later by whoever owns the process).

- [ ] **Step 5: Replace the `README.md` stub**

Must contain: one-paragraph purpose, prerequisites (link to `docs/environment-setup.md`), quick start (`npm install`, `npm run test:web`, `npm run test:mobile`), and links to `docs/qa-process.md`, `docs/getting-started-qa.md`, and the spec file.

- [ ] **Step 6: Commit**

```bash
git add docs/ README.md
git commit -m "docs: add QA process, environment setup, onboarding, and test-case-mapping docs"
```
