# Lộ trình học automation cho QA

Trước khi bắt đầu, đảm bảo đã hoàn tất [Giai đoạn 0 — Chuẩn bị môi
trường](environment-setup.md).

## Giai đoạn 1: Đọc hiểu và tự chạy test có sẵn

Mở các file trong `web/features/*.feature` và `mobile/features/*.feature`
— đây là test case viết bằng tiếng Việt/Anh dễ đọc theo khuôn
`Given/When/Then`. Chạy thử:

```powershell
npm run test:web
npm run test:mobile
```

Đọc báo cáo kết quả được in ra terminal (và file HTML/XML trong thư mục
`reports/`).

## Giai đoạn 2: Tự viết file `.feature` mới

Khi một luồng nghiệp vụ đã có sẵn step definitions (các bước
Given/When/Then đã có người viết code xử lý), bạn có thể tự viết một file
`.feature` mới tái sử dụng các bước đó, mà không cần biết code.

## Giai đoạn 3: Học sửa/viết step definition đơn giản

Tự mày mò theo tài liệu trong `web/step-definitions/` và
`mobile/step-definitions/`, nhờ dev hỗ trợ nếu cần — hiện chưa có vai trò
SDET/mentor cố định cho bước này.

## Giai đoạn 4: Tự viết step definition, page object, và thực hiện quy trình "tốt nghiệp"

Đây là lúc bạn tự thực hiện trọn vẹn cơ chế đưa một test case thủ công đã
ổn định vào bộ automation chuẩn.

### Chuẩn bị Git (chỉ cần làm một lần duy nhất trên máy mới)

Git cần biết bạn là ai trước khi cho phép commit — nếu bỏ qua bước này,
lệnh `git commit` ở dưới sẽ báo lỗi:

```powershell
git config --global user.name "Tên của bạn"
git config --global user.email "email-cua-ban@example.com"
```

Lần đầu `git push` lên GitHub, trình duyệt sẽ tự mở ra để bạn đăng nhập
và cho phép Git kết nối với tài khoản GitHub của mình — làm theo hướng
dẫn trên màn hình, chỉ cần làm một lần.

### Các bước thực hiện, theo đúng thứ tự

Trước khi bắt đầu việc mới, luôn cập nhật nhánh chính trước:

```powershell
git checkout main
git pull
```

Tạo một nhánh riêng cho thay đổi của mình:

```powershell
git checkout -b <ten-nhanh>
```

Sau đó thêm/sửa file `.feature` và step definition liên quan. Dùng lệnh
sau để xem mình đã thay đổi những file nào:

```powershell
git status
```

Rồi lưu lại thay đổi:

```powershell
git add <các-file-đã-sửa>
git commit -m "<mô-tả-ngắn-gọn-thay-đổi>"
git push -u origin <ten-nhanh>
```

Mở trình duyệt vào trang GitHub của repo — sau khi push, GitHub thường tự
hiện một nút **"Compare & pull request"**; bấm vào đó (hoặc vào tab
**Pull requests** → **New pull request** nếu không thấy), điền mô tả
ngắn gọn, rồi bấm **Create pull request**.

Sau khi tự review xong (checklist bên dưới), vào lại trang Pull Request
đó trên GitHub và bấm **Merge pull request** để hoàn tất.

### Checklist tự review trước khi merge PR của chính mình

- [ ] Nội dung scenario (Gherkin) khớp với test case gốc trong Google
      Sheet mà nó liên kết tới (qua ID `TC-xxx`, xem
      [test-case-mapping.md](test-case-mapping.md)).
- [ ] `npm run test:web` và/hoặc `npm run test:mobile` chạy pass trên máy
      mình trước khi merge.
- [ ] Không có thông tin nhạy cảm (mật khẩu thật, token, API key...) bị
      hardcode trong code.

Xem lại toàn bộ cơ chế "tốt nghiệp" và quy trình QA tổng thể tại
[qa-process.md](qa-process.md).
