# Giai đoạn 0 — Chuẩn bị môi trường (thủ công)

Làm theo đúng thứ tự, mỗi bước có lệnh kiểm tra kèm theo. Muốn setup tự
động thay vì làm từng bước, xem
[environment-setup.md](environment-setup.md).

## 0. Mở terminal

Nhấn phím **Windows** → gõ `PowerShell` → Enter. Mọi lệnh dưới đây gõ vào
đó.

**Sau khi cài phần mềm mới hoặc đổi biến môi trường: đóng cửa sổ terminal,
mở cửa sổ mới** — cửa sổ cũ không tự cập nhật.

## 1. Kiểm tra cấu hình máy

```powershell
systeminfo | findstr /i "Virtualization"
```
Cần thấy `Virtualization Enabled In Firmware: Yes`, hoặc dòng `A
hypervisor has been detected...` (cũng là tốt). Nếu không, vào BIOS/UEFI
bật "Intel VT-x"/"AMD-V".

```powershell
Get-WindowsOptionalFeature -Online -FeatureName HypervisorPlatform
```
Nếu `State: Disabled`, bật (chạy PowerShell **as Administrator**):
```powershell
Enable-WindowsOptionalFeature -Online -FeatureName HypervisorPlatform -All -NoRestart
```
Rồi **khởi động lại máy**.

```powershell
systeminfo | findstr /C:"Total Physical Memory" /C:"Available Physical Memory"
```
Tối thiểu 8GB tổng, còn trống ≥4GB.

## 2. Cài Node.js

1. Tải bản LTS (>=22) tại [nodejs.org](https://nodejs.org), cài mặc định.
2. Đóng/mở lại terminal, kiểm tra:
   ```powershell
   node -v
   ```
   Phải ra `v22` trở lên.

Nếu sau này `npm install` báo lỗi `npm.ps1 ... is not digitally signed`:
```powershell
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```

## 3. Cài Git

Tải tại [git-scm.com](https://git-scm.com), cài mặc định. Kiểm tra:
```powershell
git --version
```

## 4. Cài trình soạn thảo code (tuỳ chọn)

[Visual Studio Code](https://code.visualstudio.com) — tải và cài, không
cần cấu hình gì thêm.

## 5. Cài Android Studio + tạo emulator

1. Tải và cài [Android Studio](https://developer.android.com/studio).
2. **More Actions** → **Virtual Device Manager** → **Create Device**.
3. Chọn thiết bị mẫu (vd Pixel 6), system image **API level 33**, giữ
   mặc định các tuỳ chọn khác.
4. Khởi động thử emulator một lần để chắc nó boot được.

## 6. Thiết lập biến môi trường Android

```powershell
setx ANDROID_HOME "C:\Users\LNV\AppData\Local\Android\Sdk"
setx JAVA_HOME "C:\Program Files\Microsoft\jdk-11.0.16.101-hotspot"
```
(thay `LNV` bằng tên user Windows của bạn; đường dẫn JDK có thể khác —
xem Android Studio → Settings → Build Tools → Gradle, hoặc nếu chưa mở
project nào, dùng `Split-Path (Split-Path (Get-Command java).Source
-Parent) -Parent` để tìm JDK có sẵn trên máy)

Thêm `platform-tools` vào `PATH` (bắt buộc, `ANDROID_HOME` không tự làm
việc này):
```powershell
[Environment]::SetEnvironmentVariable('Path', [Environment]::GetEnvironmentVariable('Path','User') + ';' + $env:ANDROID_HOME + '\platform-tools', 'User')
```

Đóng/mở lại terminal, kiểm tra:
```powershell
adb devices
```
Chạy được là đạt (danh sách thiết bị có thể trống nếu emulator chưa bật).

## 7. Lấy mã nguồn

```powershell
git clone <đường-dẫn-repo-trên-github>
cd qa-automation-framework
```
Từ đây trở đi, mọi lệnh `npm`/`npx` chạy trong thư mục này.

## 8. Cài đặt cho Mobile (Appium + WebdriverIO)

Làm thủ công từ project trống (để hiểu cơ chế):
```powershell
npm init -y
npm install --save-dev appium
npm install --save-dev appium-uiautomator2-driver
npm install --save-dev webdriverio @wdio/cli @wdio/local-runner @wdio/cucumber-framework @wdio/appium-service @wdio/globals @wdio/spec-reporter @wdio/junit-reporter
```
(Driver UiAutomator2 thường cài qua `npx appium driver install
uiautomator2`, nhưng project này khai báo thẳng làm devDependency để
tránh xung đột driver cài trùng lặp trong CI.)

**Trong repo này**, các thư viện trên đã khai báo sẵn trong
`package.json`, chỉ cần:
```powershell
npm install
npx appium driver list --installed
```
Phải thấy `uiautomator2 ... [installed (npm)]`.

## 9. Cài đặt cho Web (Playwright)

Làm thủ công từ project trống:
```powershell
npm install --save-dev playwright @cucumber/cucumber typescript ts-node @types/node
npx playwright install --with-deps chromium
```
(`npx playwright install` tải browser engine thật, không phải thư viện
npm thông thường.)

**Trong repo này**, `npm install` ở bước 8 đã cài sẵn các thư viện trên
(chung một `package.json`), chỉ còn cần tải browser:
```powershell
npx playwright install --with-deps chromium
```

## 10. Kiểm tra toàn bộ (end-to-end)

```powershell
& "$env:ANDROID_HOME\emulator\emulator.exe" -list-avds
Start-Process "$env:ANDROID_HOME\emulator\emulator.exe" -ArgumentList "-avd <tên-avd>"
adb wait-for-device
adb shell getprop sys.boot_completed
```
Dòng cuối phải ra `1` (emulator boot xong).

```powershell
npm run test:web
npm run test:mobile
```
Cả hai phải **pass**. Xong, chuyển sang
[lộ trình học](getting-started-qa.md).
