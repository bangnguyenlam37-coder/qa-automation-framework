# Giai đoạn 0 — Chuẩn bị môi trường (tự động)

Tài liệu này hướng dẫn dùng script `scripts/setup-env.ps1` để tự động hoá
phần lớn việc thiết lập môi trường. Nếu muốn hiểu/làm từng bước thủ công
(khuyến nghị nếu bạn mới học), xem
[environment-setup-manual.md](environment-setup-manual.md).

## Điều kiện cần trước khi chạy script

Script **không** tự cài được các phần mềm sau — phải cài thủ công trước
(xem các mục tương ứng trong [tài liệu thủ công](environment-setup-manual.md)):

- Node.js (mục 2)
- Git (mục 3)
- Android Studio, đã tạo ít nhất một AVD (mục 5)
- Đã `git clone` dự án về máy (mục 7)

## Chạy script

Từ thư mục gốc của dự án (thư mục vừa `git clone` xuống):

```powershell
powershell -ExecutionPolicy Bypass -File scripts\setup-env.ps1
```

Script sẽ tự động:

- Thiết lập biến môi trường `ANDROID_HOME`, `JAVA_HOME` (nếu chưa có hoặc
  đang sai)
- Cài `cmdline-tools` cho Android SDK nếu thiếu
- Tạo AVD (`qa_automation_avd`, API 33) nếu chưa có
- Kiểm tra RAM và ảo hoá phần cứng
- Chạy `npm install` và `npx playwright install --with-deps chromium`

Nếu thiếu điều kiện cần (Node.js/Git/Android Studio chưa cài), script sẽ
dừng lại và báo rõ thiếu gì — quay lại cài theo
[tài liệu thủ công](environment-setup-manual.md) rồi chạy lại.

## Sau khi script chạy xong

**Đóng và mở lại terminal** trước khi chạy test — biến môi trường vừa
thiết lập chỉ có hiệu lực ở terminal mới.

Nếu script báo lỗi `npm.ps1 ... is not digitally signed`, chạy (không
cần quyền admin):
```powershell
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```
rồi chạy lại script.

## Kiểm tra toàn bộ (end-to-end)

1. Khởi động Android emulator đã tạo:
   ```powershell
   & "$env:ANDROID_HOME\emulator\emulator.exe" -list-avds
   Start-Process "$env:ANDROID_HOME\emulator\emulator.exe" -ArgumentList "-avd <tên-avd>"
   adb wait-for-device
   adb shell getprop sys.boot_completed
   ```
   Dòng cuối phải ra `1`.

2. Chạy:
   ```powershell
   npm run test:web
   npm run test:mobile
   ```

Cả hai lệnh phải báo **pass**. Nếu cả hai đều pass, môi trường của bạn đã
sẵn sàng để chuyển sang [lộ trình học](getting-started-qa.md).
