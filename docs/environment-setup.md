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

Dự án này đã khai báo `appium` và `appium-uiautomator2-driver` sẵn trong
`package.json` — bạn **không cần** cài Appium global hay chạy `driver
install` thủ công, chỉ cần các lệnh dưới đây:

```powershell
git clone <đường-dẫn-repo-trên-github>
cd qa-automation-framework
npm install
npx playwright install --with-deps chromium
```

(`cd qa-automation-framework` chỉ là lệnh đổi thư mục làm việc trong
terminal sang thư mục vừa `git clone` xuống.)

Sau khi `npm install` xong, kiểm tra driver UiAutomator2 đã sẵn sàng:

```powershell
npx appium driver list --installed
```

Phải thấy dòng `uiautomator2 ... [installed (npm)]`.

## 8. Kiểm tra toàn bộ (end-to-end)

1. Khởi động Android emulator đã tạo ở bước 5.
2. Chạy:

```powershell
npm run test:web
npm run test:mobile
```

Cả hai lệnh phải báo **pass** (không có bước nào "failed"). Nếu cả hai
đều pass, môi trường của bạn đã sẵn sàng để chuyển sang
[lộ trình học](getting-started-qa.md).
