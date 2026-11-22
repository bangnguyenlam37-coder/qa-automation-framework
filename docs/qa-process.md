# Quy trình QA tổng thể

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

## Cơ chế "tốt nghiệp" lên automation (song song với quy trình trên)

1. Test case được test thủ công ổn định qua nhiều vòng (không đổi bước
   thực hiện) — coi là "chuẩn"/regression.
2. QA (theo lộ trình học ở [getting-started-qa.md](getting-started-qa.md))
   viết lại test case đó bằng Gherkin.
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

## Tài liệu thiết kế đầy đủ

Xem toàn bộ bối cảnh, mục tiêu, các phương án đã cân nhắc và quyết định kỹ
thuật tại [spec gốc](../superpowers/specs/2026-11-22-qa-automation-framework-design.md).
