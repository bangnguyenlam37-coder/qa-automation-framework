# Thiết kế: Quy trình QA (web + mobile) tích hợp Automation Testing

## Mục đích & lý do

Team QA hiện làm việc theo một quy trình đã hình thành (nhận task → verify
tài liệu → viết test case → test qua Staging/UAT/Beta → đóng task), quản
lý test case bằng Google Sheet, quản lý task bằng Jira (hoặc tool tương
đương), và có sẵn CI/CD trên GitHub. QA hiện tại làm thủ công hoàn toàn.

Mục tiêu của tài liệu này là thiết kế một **quy trình QA hoàn chỉnh,
dùng chung cho nhiều dự án**, trong đó automation testing được tích hợp
đúng chỗ (không phải một công cụ tách rời), và đội QA thủ công **tự học
và dần làm chủ được automation** thay vì phụ thuộc hoàn toàn vào
dev/SDET.

## Mục tiêu (Goals)

- Tài liệu hoá toàn bộ quy trình QA từ lúc nhận task đến lúc đóng task,
  áp dụng nhất quán cho nhiều dự án sau này (chưa gắn vào app cụ thể).
- Automation (web + mobile Android, sẵn sàng thêm iOS sau) chạy **sớm
  nhất có thể trong quy trình** — ngay khi QA nhận sản phẩm ở môi trường
  Staging — theo đúng xu hướng shift-left, thay vì chỉ chạy ở cuối
  (UAT/Beta).
- Có framework automation chạy được thật (không chỉ tài liệu suông),
  viết test bằng Gherkin (`Given/When/Then`) cho cả web và mobile, dùng
  chung TypeScript.
- Có cơ chế rõ ràng để một test case "tốt nghiệp" từ test thủ công sang
  automation, qua review (pull request) trước khi nhập vào bộ regression
  chuẩn — đảm bảo chất lượng, tránh automation hoá tính năng còn chưa ổn
  định.
- Có lộ trình học automation cho QA thủ công, từ cài môi trường, đọc
  hiểu, đến tự viết test.
- Giữ nguyên các công cụ hiện có của team (Google Sheet cho test case &
  bug, Jira cho task, GitHub Actions cho CI) — automation gắn vào quy
  trình hiện tại, không thay thế công cụ quản lý nào.

## Không làm (Non-goals)

- Không tích hợp tự động (API) với Jira hay Google Sheet — việc tạo
  task, log bug, cập nhật trạng thái vẫn do QA làm thủ công; automation
  chỉ sinh báo cáo kết quả (CI report) để QA đọc và tự cập nhật.
- Không làm "risk-based test selection" (chỉ chạy test liên quan đến
  thay đổi) ở giai đoạn này — vì bộ regression ban đầu còn nhỏ, chạy
  toàn bộ mỗi lần là đủ đơn giản và đủ nhanh. Để lại cho tương lai khi bộ
  test lớn dần.
- Không triển khai iOS automation ngay (chỉ thiết kế sẵn chỗ để bổ
  sung).
- Không làm performance testing, security testing, visual regression
  testing, "self-healing"/AI-test trong phạm vi này.
- Không dùng device farm thật hay dịch vụ cloud trả phí — CI chạy trên
  Android emulator miễn phí (GitHub-hosted runner); QA cũng tự cài
  Android emulator trên máy cá nhân.
- Không gắn framework vào một app cụ thể trong lần bàn giao này — có ví
  dụ demo chạy được, việc "trỏ" vào app thật của từng dự án là việc làm
  sau.

## Anti-goals

- Automation không được trở thành gánh nặng làm QA thủ công chậm hơn
  hiện tại — nó phải là công cụ hỗ trợ (chạy regression hộ), không phải
  thêm việc.
- Framework không được phức tạp tới mức QA không-biết-code không đụng
  được vào file nào — file test (Gherkin) luôn là nơi QA tự viết/sửa
  được.
- Không hard-code app/URL/task-tool cụ thể vào logic framework — mọi
  target phải nằm ở cấu hình, để đổi dự án dễ dàng.
- Không tự động hoá một test case khi tính năng chưa ổn định — tránh
  automation phải sửa liên tục, gây mất niềm tin vào bộ test.

## Ràng buộc (Constraints)

- Mobile: chỉ có môi trường Android hiện tại (không có máy Mac/thiết bị
  iOS) → không thể build/test iOS thật sự lúc này.
- CI: GitHub Actions, dùng runner do GitHub host (không self-hosted,
  không thiết bị thật) → test mobile trong CI chạy trên **Android
  emulator**.
- Test case & bug log vẫn sống trong Google Sheet; task test vẫn sống
  trong Jira (hoặc tool tương đương) — không thay thế các công cụ này.
- QA sẽ **tự cài đặt và chạy test (cả web lẫn mobile) ngay trên máy cá
  nhân**, không chỉ dựa vào CI — mỗi máy QA cần Node.js, Appium server,
  Android SDK/emulator. Tài liệu setup phải nêu cấu hình máy tối thiểu
  khuyến nghị (RAM, bật virtualization).
- Trình độ kỹ thuật nền tảng của QA **chưa rõ** — tài liệu phải giả định
  có thể có người chưa quen terminal/Git/cài đặt phần mềm, bắt đầu từ
  bước cơ bản nhất.
- Chưa xác nhận máy cá nhân của từng QA có đủ cấu hình chạy Android
  emulator (RAM, virtualization) hay không — tài liệu `environment-setup.md`
  nên có bước kiểm tra nhanh cấu hình máy ở đầu Giai đoạn 0, để phát
  hiện sớm máy nào cần nâng cấp/xin hỗ trợ IT.
- Phạm vi lần bàn giao này: chạy thử cơ chế "tốt nghiệp" (Gherkin → PR
  → tự review → merge) trên **test mẫu demo** (saucedemo.com + APK demo)
  là đủ; áp dụng với test case thật trong Google Sheet để lại cho giai
  đoạn tích hợp vào dự án thật sau này.

## Phần 1: Quy trình QA tổng thể

Áp dụng cho mỗi task/tính năng, đi qua 3 môi trường theo thứ tự
**Staging → UAT → Beta**.

| # | Giai đoạn | Nội dung | Nơi lưu / công cụ |
|---|-----------|----------|---------------------|
| 1 | Nhận task | QA nhận yêu cầu/ticket từ PM/BA | Jira (hoặc tool tương đương) |
| 2 | Verify tài liệu | Làm rõ nghiệp vụ, góp ý bổ sung PRD cùng BA/PM | PRD |
| 3 | Viết checklist + test case | Viết test case chi tiết, gắn ID (vd `TC-001`) | Google Sheet |
| 4 | (Tuỳ chọn) Tạo test data | Chuẩn bị tài khoản/dữ liệu cần để test | - |
| 5 | Nhận sản phẩm & tạo task test | Dev bàn giao build; QA tạo task test, liên kết ticket gốc + test case liên quan | Jira |
| 6 | **Test ở Staging** | **Automation** chạy bộ regression chuẩn (CI hoặc QA tự chạy local) trước/song song. **Thủ công**: QA test tính năng mới theo test case + khám phá thêm (exploratory). Có bug → log → báo dev → verify lại sau khi fix → lặp tới khi hết bug chặn | Google Sheet (bug), CI report |
| 7 | **Test ở UAT** | Automation chạy lại bộ regression chuẩn. Có bug → verify lại + regression các case liên quan → lặp tới khi không còn bug mới | Google Sheet, CI report |
| 8 | **Test ở Beta** | Tương tự UAT, môi trường gần người dùng thật nhất | Google Sheet, CI report |
| 9 | Hoàn tất, đóng task | Cập nhật trạng thái task, đóng task | Jira |

### Cơ chế "tốt nghiệp" lên automation (song song với quy trình trên)

1. Test case được test thủ công ổn định qua nhiều vòng (không đổi bước
   thực hiện) — coi là "chuẩn"/regression.
2. QA (theo lộ trình học ở Phần 2) viết lại test case đó bằng Gherkin.
3. Tạo pull request vào repo automation.
4. **Giai đoạn hiện tại: tester tự review PR của mình** (chưa có vai trò
   SDET/QA lead riêng) trước khi merge vào bộ regression chuẩn. Đây là
   quyết định tạm thời cho giai đoạn đầu — khi team trưởng thành hơn có
   thể bổ sung một vai trò review độc lập.
5. Từ lần chạy kế tiếp, test case này tự động có mặt ở **mọi** lần chạy
   automation (Staging, UAT, Beta) — không cần viết lại.

Vì sao chạy automation sớm nhất từ Staging: khớp xu hướng "shift-left"
hiện nay — phát hiện lỗi hồi quy càng sớm càng rẻ để sửa, và giải phóng
thời gian QA thủ công để tập trung vào tính năng mới thay vì re-test lại
toàn bộ các case cũ.

## Phần 2: Automation Framework (kỹ thuật)

### Công nghệ đã chọn

- **Ngôn ngữ:** TypeScript cho toàn bộ framework (web lẫn mobile).
- **Web:** Playwright + Cucumber (`playwright-bdd` hoặc tương đương) —
  test case dạng file `.feature` (Gherkin), step definitions bằng
  Playwright API.
- **Mobile (Android trước):** Appium (driver `UiAutomator2`) +
  WebdriverIO + Cucumber — cùng kiểu file `.feature`. Kiến trúc tách
  driver theo platform để sau này thêm iOS (driver `XCUITest`) không
  cần đổi cấu trúc feature file/step definition.
- **Mẫu thiết kế code:** Page Object Model cho cả web và mobile.
- **CI/CD:** GitHub Actions, 2 workflow riêng (web / mobile), mobile
  chạy Android emulator trên GitHub-hosted runner. Cả hai sinh báo cáo
  Cucumber HTML report, publish làm artifact.
- **Demo chạy thử sẵn:** web test mẫu chạy với trang demo public
  (`saucedemo.com`); mobile test mẫu chạy với một APK demo mã nguồn mở
  đóng gói sẵn trong repo. Khi áp dụng dự án thật, chỉ đổi `baseURL`
  (web) và đường dẫn APK/package name (mobile) trong file cấu hình.
- **Liên kết với Google Sheet:** mỗi file `.feature` có comment đầu file
  ghi ID test case tương ứng (`TC-xxx`) để tra cứu chéo bằng mắt — không
  đồng bộ tự động.

### Lộ trình học cho QA (đưa vào `docs/`)

- **Giai đoạn 0:** chuẩn bị môi trường từ số 0 — cài Node.js, Git, VS
  Code, dùng terminal cơ bản, cài Android Studio/SDK, tạo Android
  emulator, cài Appium server. Áp dụng cho cả web và mobile, chạy local.
- **Giai đoạn 1:** đọc hiểu file `.feature` có sẵn, tự chạy được test
  (web + mobile local) bằng 1 lệnh có sẵn, đọc báo cáo kết quả.
- **Giai đoạn 2:** tự viết file `.feature` mới cho luồng đã có step
  definitions tái sử dụng được.
- **Giai đoạn 3:** học sửa/viết step definition đơn giản (tự mày mò theo
  tài liệu, nhờ dev hỗ trợ nếu cần — hiện chưa có vai trò SDET/mentor cố
  định).
- **Giai đoạn 4:** tự viết step definition và page object mới hoàn
  toàn, tự thực hiện trọn vẹn quy trình "tốt nghiệp" test case (viết
  Gherkin → tạo pull request → tự review → merge).

### Cấu trúc thư mục (đề xuất, builder có thể tinh chỉnh)

```
qa-automation-framework/
├── web/
│   ├── features/        (.feature files - Gherkin)
│   ├── step-definitions/
│   ├── pages/            (Page Object Model)
│   └── playwright.config.ts
├── mobile/
│   ├── features/
│   ├── step-definitions/
│   ├── pages/
│   ├── apps/             (APK demo + chỗ để APK dự án thật sau này)
│   └── wdio.conf.ts
├── docs/
│   ├── README.md
│   ├── qa-process.md       (toàn bộ Phần 1 - quy trình QA, dạng tài liệu nội bộ)
│   ├── environment-setup.md (giai đoạn 0)
│   ├── getting-started-qa.md (lộ trình học, giai đoạn 1-4)
│   └── test-case-mapping.md (quy ước liên kết Google Sheet ↔ feature file)
├── .github/workflows/
│   ├── web-tests.yml
│   └── mobile-tests.yml
└── package.json
```

## Vị trí lưu trữ

- Repo mới, độc lập, tên `qa-automation-framework`, **public** trên
  GitHub — vì mục tiêu là **không tốn phí**: GitHub Actions trên repo
  public được miễn phí hoàn toàn (không giới hạn phút chạy), nên CI
  không cần thiết kế dè dặt về tần suất/concurrency để tiết kiệm phút
  chạy.
- Tạo tại `D:\Projects\qa-automation-framework`, sau đó push lên GitHub
  org của team (tên org + thời điểm push: xác nhận với người dùng khi
  sẵn sàng, không chặn thiết kế này).

## Những gì để lại cho builder quyết định

- Chọn cụ thể package Cucumber-Playwright nào và phiên bản.
- Chọn APK demo cụ thể cho mobile (mã nguồn mở, ổn định, không cần tài
  khoản đăng nhập).
- Cấu hình chi tiết GitHub Actions (cache dependency, matrix Node.js...).
  Mặc định: npm + Node.js LTS.
- Định dạng báo cáo test (Cucumber HTML report mặc định là đủ).
- Số vòng test thủ công ổn định cần thiết trước khi một test case đủ
  điều kiện "tốt nghiệp" lên automation (đề xuất: 2-3 vòng không đổi
  bước thực hiện, QA lead có thể điều chỉnh).
- Nội dung chi tiết từng trang tài liệu trong `docs/` (khung đã có ở
  trên).
