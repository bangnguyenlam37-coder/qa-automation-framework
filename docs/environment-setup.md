# Giai đoạn 0 — Chuẩn bị môi trường

Tài liệu này giả định bạn **chưa từng dùng terminal, Git, hay cài đặt công
cụ lập trình** — làm theo đúng thứ tự, mỗi bước có cách kiểm tra đã làm
đúng chưa.

Sau khi làm xong các bước 2–4 (cài Node.js, Git, trình soạn thảo) và bước
7 (`git clone` dự án), bạn có thể chạy script `scripts/setup-env.ps1` từ
thư mục gốc của dự án để tự động hoá các bước còn lại có thể tự động hoá
được (biến môi trường, cmdline-tools, AVD, `npm install`):

```powershell
powershell -ExecutionPolicy Bypass -File scripts\setup-env.ps1
```

Các bước script không tự làm được (cài Node.js/Git/Android Studio) nó sẽ
tự dừng và nhắc làm thủ công nếu thiếu — lúc đó quay lại làm theo các mục
bên dưới. Sau khi script chạy xong, **đóng và mở lại terminal** trước khi
chạy test (xem lý do ở mục 6).

## 1. Kiểm tra cấu hình máy (bắt buộc làm trước khi cài gì khác)

Android emulator cần máy đủ RAM và **đã bật ảo hoá phần cứng** — nếu
không, emulator sẽ chạy cực chậm hoặc liên tục báo lỗi "System UI isn't
responding".

Trên Windows, mở PowerShell và chạy:

```powershell
systeminfo | findstr /i "Virtualization"
```

Tìm dòng `Virtualization Enabled In Firmware: Yes`. Nếu máy đã bật sẵn
Hyper-V hoặc Windows Hypervisor Platform từ trước, dòng này có thể **không
hiện ra** — thay vào đó bạn sẽ thấy dòng `A hypervisor has been detected.
Features required for Hyper-V will not be displayed.` Dòng đó **cũng là
dấu hiệu tốt** (nghĩa là ảo hoá đã hoạt động), không phải lỗi — cứ tiếp
tục các bước sau.

Nếu không thấy cả hai dòng trên, hoặc thấy rõ ràng `No`, cần vào BIOS/UEFI
máy để bật (tìm mục tên "Intel VT-x", "AMD-V", hoặc "Virtualization
Technology"), nhờ IT hỗ trợ nếu không chắc.

Kiểm tra xem tính năng **Windows Hypervisor Platform** của Windows đã bật
chưa:

```powershell
Get-WindowsOptionalFeature -Online -FeatureName HypervisorPlatform
```

Nếu `State` hiện `Disabled`, bật bằng lệnh sau (mở PowerShell với quyền
**Run as Administrator**):

```powershell
Enable-WindowsOptionalFeature -Online -FeatureName HypervisorPlatform -All -NoRestart
```

Sau đó **khởi động lại máy** — bước này bắt buộc để tính năng có hiệu
lực. Nếu không bật tính năng này (hoặc tương đương), emulator sẽ chạy rất
chậm và hay báo lỗi "System UI isn't responding".

Kiểm tra RAM còn trống:

```powershell
systeminfo | findstr /C:"Total Physical Memory" /C:"Available Physical Memory"
```

RAM khuyến nghị: tổng tối thiểu 8GB, còn trống ít nhất 4GB khi chạy
emulator.

## 2. Cài Node.js

Tải bản LTS (>=22) tại [nodejs.org](https://nodejs.org). Sau khi cài,
kiểm tra:

```powershell
node -v
```

Kết quả phải hiển thị một số bắt đầu bằng `v22` trở lên.

Nếu chạy `npm install` (ở bước 7) báo lỗi dạng `npm.ps1 cannot be loaded
... is not digitally signed` — đây là PowerShell chặn chạy file `.ps1`
chưa ký số, không phải lỗi của project (npm trên Windows có một wrapper
`npm.ps1`). Sửa bằng cách cho phép chạy script do máy tự có (không cần
quyền admin):

```powershell
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```

Kiểm tra lại:

```powershell
Get-ExecutionPolicy -Scope CurrentUser
```

phải ra `RemoteSigned`.

## 3. Cài Git

Tải tại [git-scm.com](https://git-scm.com). Kiểm tra:

```powershell
git --version
```

## 4. Cài trình soạn thảo code

Khuyến nghị [Visual Studio Code](https://code.visualstudio.com) — chỉ cần
tải và cài, không cần cấu hình thêm ở bước này.

## 5. Cài Android Studio + SDK, tạo emulator

1. Tải và cài [Android Studio](https://developer.android.com/studio).
2. Mở Android Studio → **More Actions** → **Virtual Device Manager** →
   **Create Device**.
3. Chọn một thiết bị mẫu (ví dụ Pixel 6), chọn system image **API level 33**
   (khớp với AVD mà `scripts/setup-env.ps1` tạo; CI dùng API 30 riêng, vì
   CI tự tải system image mới mỗi lần chạy nên không phụ thuộc máy QA), để
   các tuỳ chọn khác mặc định.
4. Khởi động thử emulator vừa tạo một lần để chắc nó boot được.

## 6. Thiết lập biến môi trường Android

Cài Android Studio ở bước 5 **không** tự động khai báo các biến môi
trường mà Appium cần để tìm SDK và Java. Thiết lập (thay `LNV` bằng tên
user Windows của bạn nếu khác):

```powershell
setx ANDROID_HOME "C:\Users\LNV\AppData\Local\Android\Sdk"
setx JAVA_HOME "C:\Program Files\Microsoft\jdk-11.0.16.101-hotspot"
```

(Đường dẫn `JAVA_HOME` có thể khác tuỳ bản JDK đi kèm Android Studio — mở
Android Studio → **Settings** → **Build Tools** → **Gradle** để xem
đường dẫn JDK thật trên máy bạn. Mục "Gradle JDK" chỉ hiện khi đang mở
một project, nếu chưa có project nào mở, bạn có thể dùng tạm một JDK độc
lập khác đã cài trên máy — kiểm tra bằng
`Split-Path (Split-Path (Get-Command java).Source -Parent) -Parent`.)

`ANDROID_HOME` không tự thêm `adb` vào `PATH` — cần thêm thủ công
thư mục `platform-tools` bên trong nó:

```powershell
[Environment]::SetEnvironmentVariable('Path', [Environment]::GetEnvironmentVariable('Path','User') + ';' + $env:ANDROID_HOME + '\platform-tools', 'User')
```

**Đóng và mở lại terminal** để biến môi trường có hiệu lực, rồi kiểm tra:

```powershell
adb devices
```

Phải chạy được (không báo "command not found"). Danh sách thiết bị có
thể trống nếu emulator chưa bật — vậy là bình thường ở bước này.

## 7. Lấy mã nguồn và cài dependencies

### 7.1. Lấy mã nguồn

```powershell
git clone <đường-dẫn-repo-trên-github>
cd qa-automation-framework
```

(`cd qa-automation-framework` chỉ là lệnh đổi thư mục làm việc trong
terminal sang thư mục vừa `git clone` xuống.)

### 7.2. Dependencies thực chất gồm những gì (làm thủ công nếu bắt đầu từ project trống)

Nếu bắt đầu từ một project Node hoàn toàn trống (không có sẵn
`package.json` như repo này), các lệnh thủ công sẽ là:

1. Khởi tạo project:

   ```powershell
   npm init -y
   ```

2. Cài Appium (công cụ điều khiển thiết bị/emulator):

   ```powershell
   npm install --save-dev appium
   ```

3. Cài driver UiAutomator2 (phần Appium dùng để nói chuyện với Android) —
   có 2 cách khác nhau:

   - **Cách phổ biến trong hầu hết tài liệu Appium:**
     `npx appium driver install uiautomator2` — tải driver về và lưu vào
     thư mục cấu hình riêng của Appium (`~/.appium`), không ghi gì vào
     `package.json`.
   - **Cách dự án này chọn:**
     `npm install --save-dev appium-uiautomator2-driver` — khai báo driver
     thẳng vào `package.json` như một thư viện bình thường, Appium tự
     nhận ra mà không cần chạy `driver install` riêng. Lý do chọn cách
     này: chạy `appium driver install uiautomator2` trong CI từng gây lỗi
     fatal vì driver bị cài trùng 2 lần (một lần qua npm, một lần qua
     Appium tự tải) xung đột nhau.

4. Cài WebdriverIO + Cucumber (framework viết test BDD, điều khiển
   Appium):

   ```powershell
   npm install --save-dev webdriverio @wdio/cli @wdio/local-runner @wdio/cucumber-framework @wdio/appium-service @wdio/globals @wdio/spec-reporter @wdio/junit-reporter
   ```

5. Cài Playwright + Cucumber (cho phần test web):

   ```powershell
   npm install --save-dev playwright @cucumber/cucumber typescript ts-node @types/node
   npx playwright install --with-deps chromium
   ```

### 7.3. Trong repo này, chỉ cần chạy

`package.json` của repo **đã khai báo sẵn** toàn bộ thư viện ở mục 7.2
làm `devDependencies` — nên không cần tự gõ từng lệnh `npm install
--save-dev ...` ở trên, chỉ cần:

```powershell
npm install
npx playwright install --with-deps chromium
```

Lệnh `npm install` này thực chất tương đương với việc chạy tay cả 4 lệnh
cài đặt ở mục 7.2 — vì tất cả thư viện đó đã được liệt kê sẵn trong
`package.json`.

Sau khi `npm install` xong, kiểm tra driver UiAutomator2 đã sẵn sàng:

```powershell
npx appium driver list --installed
```

Phải thấy dòng `uiautomator2 ... [installed (npm)]`.

## 8. Kiểm tra toàn bộ (end-to-end)

1. Khởi động Android emulator đã tạo ở bước 5. Có thể mở qua giao diện
   Android Studio (Virtual Device Manager), hoặc chạy thẳng từ dòng lệnh
   mà không cần mở Android Studio:

   ```powershell
   & "$env:ANDROID_HOME\emulator\emulator.exe" -list-avds
   Start-Process "$env:ANDROID_HOME\emulator\emulator.exe" -ArgumentList "-avd <tên-avd-lấy-từ-lệnh-trên>"
   ```

   Chờ emulator boot xong hoàn toàn trước khi chạy test:

   ```powershell
   adb wait-for-device
   adb shell getprop sys.boot_completed
   ```

   phải trả về `1`.

2. Chạy:

```powershell
npm run test:web
npm run test:mobile
```

Cả hai lệnh phải báo **pass** (không có bước nào "failed"). Nếu cả hai
đều pass, môi trường của bạn đã sẵn sàng để chuyển sang
[lộ trình học](getting-started-qa.md).
