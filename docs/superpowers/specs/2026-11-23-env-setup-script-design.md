# Thiết kế ngắn: Script tự động hoá môi trường

## Mục đích & lý do

`docs/environment-setup.md` hiện là hướng dẫn hoàn toàn thủ công. Bổ sung
một script PowerShell tự động hoá các bước **có thể** tự động hoá được,
giảm thời gian setup cho QA mới — **không xoá, không thay thế** tài liệu
thủ công hiện có (vẫn giữ cho người muốn tự làm tay, hoặc khi script gặp
lỗi trên máy đặc thù).

## Mục tiêu

- Một file `scripts/setup-env.ps1`, chạy trên Windows PowerShell.
- Tự động hoá:
  - Kiểm tra RAM còn trống + trạng thái Windows Hypervisor Platform (chỉ
    báo, không tự bật — cần quyền admin + có thể cần restart).
  - Kiểm tra Node.js, Git đã cài chưa — nếu thiếu, báo rõ + link tải,
    dừng script (không tự cài, vì cần trình cài GUI tương tác).
  - Kiểm tra Android SDK đã có chưa (dò đường dẫn chuẩn
    `%LOCALAPPDATA%\Android\Sdk`) — nếu hoàn toàn chưa có, báo "cài
    Android Studio trước" rồi dừng.
  - Tự set biến môi trường `ANDROID_HOME`/`JAVA_HOME` (`setx`) nếu phát
    hiện đường dẫn chuẩn và biến chưa được set.
  - Tự tải Android cmdline-tools (nếu SDK có nhưng thiếu cmdline-tools)
    và tạo AVD bằng `avdmanager` nếu chưa có AVD nào tên
    `qa_automation_avd`.
  - Chạy `npm install` và `npx playwright install --with-deps chromium`.
- **Idempotent:** chạy lại nhiều lần không lỗi, không tạo trùng AVD,
  không ghi đè biến môi trường đã đúng.

## Không làm (Non-goals)

- Không tự cài Node.js, Git, Android Studio, VS Code.
- Không tự bật Windows Hypervisor Platform.
- Không xoá/thay thế `environment-setup.md`.
- Không hỗ trợ macOS/Linux (QA team hiện dùng Windows).

## Quyết định kỹ thuật

- Vị trí: `scripts/setup-env.ps1`.
- Dùng lại đúng các lệnh đã kiểm chứng thật trong phiên debug trước đó
  (`avdmanager create avd`, `aapt`, `setx ANDROID_HOME/JAVA_HOME`,
  `Get-WindowsOptionalFeature`).
- AVD mặc định: tên `qa_automation_avd`, system image
  `system-images;android-33;google_apis;x86_64` — đây là bản đã chạy ổn
  định thật trong phiên debug (API 34 bị `avdmanager` từ chối, API 30
  chưa có sẵn trên máy nên sẽ cần tải thêm, tốn thời gian hơn đáng kể).
  Vì vậy script mặc định dùng API 33; cập nhật luôn `environment-setup.md`
  từ "API level 30" thành "API level 33" để nhất quán giữa tài liệu và
  script (CI vẫn dùng API 30 riêng vì `reactivecircus/android-emulator-runner`
  tự tải ảnh hệ thống mới mỗi lần, không phụ thuộc máy QA).

## Để lại cho builder

- Cách trình bày output (màu sắc, mức độ chi tiết log).
- Thông báo lỗi cụ thể khi `avdmanager`/`sdkmanager` trả lỗi khác (ví dụ
  mất mạng khi tải cmdline-tools).
