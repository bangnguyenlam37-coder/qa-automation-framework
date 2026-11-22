# Giai đoạn 0 — Chuẩn bị môi trường

Tài liệu này giả định bạn **chưa từng dùng terminal, Git, hay cài đặt công
cụ lập trình** — làm theo đúng thứ tự, mỗi bước có cách kiểm tra đã làm
đúng chưa.

## 1. Kiểm tra cấu hình máy (bắt buộc làm trước khi cài gì khác)

Android emulator cần máy đủ RAM và **đã bật ảo hoá phần cứng** — nếu
không, emulator sẽ chạy cực chậm hoặc liên tục báo lỗi "System UI isn't
responding".

Trên Windows, mở PowerShell và chạy:

```powershell
systeminfo | findstr /i "Virtualization"
```

Tìm dòng `Virtualization Enabled In Firmware: Yes` — nếu là `No`, cần vào
BIOS/UEFI máy để bật (tìm mục tên "Intel VT-x", "AMD-V", hoặc
"Virtualization Technology"), nhờ IT hỗ trợ nếu không chắc.

Nếu dòng đó đã là `Yes` nhưng emulator vẫn chậm/bị ANR, Windows cần bật
thêm tính năng **Windows Hypervisor Platform** (mở PowerShell với quyền
**Run as Administrator**):

```powershell
Enable-WindowsOptionalFeature -Online -FeatureName HypervisorPlatform -All -NoRestart
```

Sau đó **khởi động lại máy** — bước này bắt buộc để tính năng có hiệu
lực.

RAM khuyến nghị: tối thiểu 8GB, còn trống ít nhất 4GB khi chạy emulator.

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
3. Chọn một thiết bị mẫu (ví dụ Pixel 6), chọn system image **API level
   30** (khớp với emulator dùng trong CI), để các tuỳ chọn khác mặc định.
4. Khởi động thử emulator vừa tạo một lần để chắc nó boot được.

## 6. Cài Appium + driver UiAutomator2

```powershell
npm install -g appium
appium driver install uiautomator2
```

(Hoặc cài cục bộ trong từng project qua `npx appium` — không bắt buộc cài
global.)

## 7. Lấy mã nguồn và cài dependencies

```powershell
git clone <đường-dẫn-repo-trên-github>
cd qa-automation-framework
npm install
npx playwright install --with-deps chromium
```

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
