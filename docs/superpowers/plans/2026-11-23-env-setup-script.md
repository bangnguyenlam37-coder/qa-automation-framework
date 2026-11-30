# Environment Setup Script Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add one idempotent PowerShell script that automates everything in `docs/environment-setup.md` that *can* be automated (env vars, Android cmdline-tools, AVD creation, npm/Playwright install), without touching or replacing the manual doc.

**Architecture:** A single script file with testable functions defined first, guarded so it can be dot-sourced (for testing individual functions) or run directly (executes the orchestration at the bottom). No new dependencies, no test framework — verification is direct PowerShell assertions against this real, already-configured dev machine, dot-sourcing the script and calling functions in isolation.

**Tech Stack:** PowerShell 5.1 (matches this session's shell), `avdmanager`/`aapt` from the Android SDK, `setx` for persistent env vars.

**Spec:** `docs/superpowers/specs/2026-11-23-env-setup-script-design.md`

## Global Constraints

- Windows PowerShell only (no macOS/Linux support).
- Does NOT auto-install Node.js, Git, Android Studio, or VS Code — detect and report with a download link, then stop.
- Does NOT auto-enable Windows Hypervisor Platform — detect and report only.
- Does NOT delete, replace, or shorten `docs/environment-setup.md` — it stays the full manual reference.
- Must be idempotent: running it twice produces no duplicate AVD and no clobbered env vars.
- AVD name: `qa_automation_avd`. System image: `system-images;android-33;google_apis;x86_64` (not API 30 — see spec's rationale).

## Review Focus

1. No Android SDK present at all (fresh machine) — script must stop with a clear "install Android Studio first" message, not fail deep inside AVD creation with a cryptic path-not-found error.
2. `ANDROID_HOME`/`JAVA_HOME` already set to a value the user chose deliberately (different from the auto-detected default) — script must detect "already set" and leave it alone, never silently overwrite a working custom setup.
3. Script run twice in a row — must not attempt to create `qa_automation_avd` a second time (avdmanager errors loudly on a duplicate name) and must not re-download cmdline-tools if already present.
4. No internet access when cmdline-tools need downloading — must surface a clear "network error, check your connection" message, not an unhandled exception stack trace.
5. Node.js or Git missing — must report which one and a download link, and must stop *before* reaching `npm install` (which would otherwise fail with a much less clear "'npm' is not recognized" error).

---

### Task 1: `scripts/setup-env.ps1`

**Files:**
- Create: `scripts/setup-env.ps1`

**Interfaces:**
- Produces (for Task 2, informational only — no code dependency): confirms the script exists at `scripts/setup-env.ps1` so the doc can link to it.

- [ ] **Step 1: Write `Test-Prerequisite` and verify it against Node.js/Git on this machine**

Signature: `function Test-Prerequisite { param([Parameter(Mandatory)][string]$Name, [Parameter(Mandatory)][string]$Command, [Parameter(Mandatory)][string]$DownloadUrl) }`. Returns `$true` if `Get-Command $Command` resolves, else writes `Write-Warning "$Name not found. Download: $DownloadUrl"` and returns `$false`. Guard the bottom of the file so running it directly executes the orchestration, but dot-sourcing (`. .\scripts\setup-env.ps1`) only defines functions:

```powershell
if ($MyInvocation.InvocationName -ne '.') {
    # orchestration goes here (added in later steps)
}
```

Run:
```powershell
. .\scripts\setup-env.ps1
Test-Prerequisite -Name 'Node.js' -Command 'node' -DownloadUrl 'https://nodejs.org'
Test-Prerequisite -Name 'NoSuchTool' -Command 'nosuchtool12345' -DownloadUrl 'https://example.com'
```
Expected: first call returns `True` (Node.js is installed on this machine); second call prints a `Write-Warning` containing "NoSuchTool not found" and returns `False`.

- [ ] **Step 2: Write `Get-AndroidSdkPath` and verify it finds this machine's real SDK**

Signature: `function Get-AndroidSdkPath { }` — returns `"$env:LOCALAPPDATA\Android\Sdk"` if `Test-Path` on that directory is true, else `$null`.

Run:
```powershell
. .\scripts\setup-env.ps1
Get-AndroidSdkPath
```
Expected: prints `C:\Users\LNV\AppData\Local\Android\Sdk` (this machine's real, already-installed SDK path).

- [ ] **Step 3: Write `Set-AndroidEnvVars` and verify it skips an already-set variable without overwriting it**

Signature: `function Set-AndroidEnvVars { param([Parameter(Mandatory)][string]$SdkPath, [Parameter(Mandatory)][string]$JavaHomePath) }` — checks `$env:ANDROID_HOME`/`$env:JAVA_HOME` (the current session's view, which already reflects whatever's persisted — this is also what matters practically, since that's what any script run afterward in the same session actually sees). For each: if already non-empty, write `Write-Host "$name already set to <value>, leaving it"` and skip; otherwise call `setx $name $value` (persists it for future sessions) **and** set `$env:$name = $value` (so it's usable immediately in *this* session too, without needing a new terminal), then write `Write-Host "$name set to $value"`. Returns nothing; behavior is observed via its `Write-Host` output.

Run (fakes BOTH vars so neither branch calls the real `setx` — overrides only this process's in-memory `$env:`, never touches the real persisted value, safe to run without cleanup):
```powershell
. .\scripts\setup-env.ps1
$env:ANDROID_HOME = 'C:\fake\preexisting\sdk'
$env:JAVA_HOME = 'C:\fake\preexisting\jdk'
Set-AndroidEnvVars -SdkPath 'C:\should\not\be\used' -JavaHomePath 'C:\should\not\be\used'
```
Expected: output contains "ANDROID_HOME already set to C:\fake\preexisting\sdk, leaving it" and "JAVA_HOME already set to C:\fake\preexisting\jdk, leaving it" — proving the function reads `$env:ANDROID_HOME`/`$env:JAVA_HOME` (not a different persistence tier the test can't safely fake) and never calls `setx` for either one.

- [ ] **Step 4: Write `Install-CmdlineToolsIfMissing` and `New-AvdIfMissing`, verify both report "already present" on this machine**

Signatures:
- `function Install-CmdlineToolsIfMissing { param([Parameter(Mandatory)][string]$SdkPath) }` — if `Test-Path "$SdkPath\cmdline-tools\latest\bin\avdmanager.bat"`, write `Write-Host "cmdline-tools already present"` and return; otherwise download `commandlinetools-win-9862592_latest.zip` from `https://dl.google.com/android/repository/` into a temp dir and extract into `$SdkPath\cmdline-tools\latest`, wrapping the download in try/catch that re-throws as `"Network error downloading cmdline-tools: $_"` on failure (Review Focus #4).
- `function New-AvdIfMissing { param([Parameter(Mandatory)][string]$SdkPath, [string]$AvdName = 'qa_automation_avd', [string]$SystemImage = 'system-images;android-33;google_apis;x86_64') }` — run `avdmanager.bat list avd`; if output contains `$AvdName`, write `Write-Host "AVD $AvdName already exists"` and return; otherwise create it with `-d pixel_6`, piping `"no"` to stdin the same way this session's manual run did (Review Focus #3).

Run:
```powershell
. .\scripts\setup-env.ps1
$sdk = Get-AndroidSdkPath
Install-CmdlineToolsIfMissing -SdkPath $sdk
New-AvdIfMissing -SdkPath $sdk
```
Expected: "cmdline-tools already present" and "AVD qa_automation_avd already exists" (both true on this machine from the earlier debugging session — this *is* the idempotency proof Review Focus #3 asks for).

- [ ] **Step 5: Write `Test-RamAndVirtualization`**

Signature: `function Test-RamAndVirtualization { }` — runs `systeminfo` and `Get-WindowsOptionalFeature -Online -FeatureName HypervisorPlatform` (wrapped in try/catch — this call requires elevation and may itself throw; catch and report "run as Administrator to check" rather than letting the whole script crash), prints RAM free/total and WHPX state as informational `Write-Host` lines. Returns nothing; it only ever warns, never stops the script (matches the spec: "chỉ báo, không tự bật").

Run:
```powershell
. .\scripts\setup-env.ps1
Test-RamAndVirtualization
```
Expected: prints total/free RAM figures and either the WHPX state or an "run as Administrator" notice, with no unhandled exception.

- [ ] **Step 6: Write the orchestration block and `Install-ProjectDependencies`, run the full script end-to-end twice**

`function Install-ProjectDependencies { npm install; npx playwright install --with-deps chromium }`. In the `if ($MyInvocation.InvocationName -ne '.')` block: call `Test-RamAndVirtualization`; call `Test-Prerequisite` for Node.js and Git, and if either returns `$false`, `Write-Error` a summary and `exit 1` *before* touching anything Android-related (Review Focus #5); call `Get-AndroidSdkPath`, and if `$null`, `Write-Error "Android SDK not found — install Android Studio first, then re-run this script."` and `exit 1` (Review Focus #1); otherwise call `Set-AndroidEnvVars`, `Install-CmdlineToolsIfMissing`, `New-AvdIfMissing`, then `Install-ProjectDependencies`.

Run:
```powershell
powershell -File .\scripts\setup-env.ps1
powershell -File .\scripts\setup-env.ps1
```
Expected: both runs complete with exit code 0; the second run's output shows "already set"/"already present"/"already exists" for every Android-related step (no duplicate work, no errors) — the full-script idempotency proof.

- [ ] **Step 7: Commit**

```bash
git add scripts/setup-env.ps1
git commit -m "feat: add idempotent PowerShell environment setup script"
```

---

### Task 2: Link the script from the manual docs + fix the API-level mismatch

**Files:**
- Modify: `docs/environment-setup.md`

**Interfaces:**
- Consumes: Task 1's `scripts/setup-env.ps1` existing at that exact path (link target only, no code dependency).

- [ ] **Step 1: Add a short note near the top pointing at the script, and change "API level 30" to "API level 33"**

At the top of the "Giai đoạn 0" doc (after the existing intro paragraph), add one short paragraph: QA có thể chạy `powershell -File scripts\setup-env.ps1` để tự động hoá các bước có thể tự động hoá được trong tài liệu này (biến môi trường, cmdline-tools, AVD, `npm install`); các bước còn lại (cài Node.js/Git/Android Studio) script sẽ tự dừng và nhắc làm thủ công nếu thiếu. Then find the existing "API level 30" text in step 5 and change it to "API level 33" so the manual instructions match what the script creates.

- [ ] **Step 2: Verify the doc is internally consistent**

Run:
```bash
grep -n "API level" docs/environment-setup.md
grep -c "API level 30" docs/environment-setup.md
```
Expected: the `API level` line now reads "API level 33"; the count of remaining "API level 30" occurrences is `0`.

- [ ] **Step 3: Commit**

```bash
git add docs/environment-setup.md
git commit -m "docs: link the new setup script, fix AVD API level to match it (33)"
```
