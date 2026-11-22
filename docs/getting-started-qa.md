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
ổn định vào bộ automation chuẩn. Các lệnh Git cần dùng, theo đúng thứ tự:

```powershell
git checkout -b <ten-nhanh>
```

Sau đó thêm/sửa file `.feature` và step definition liên quan, rồi:

```powershell
git add <các-file-đã-sửa>
git commit -m "<mô-tả-ngắn-gọn-thay-đổi>"
git push -u origin <ten-nhanh>
```

Cuối cùng, mở một **Pull Request** trên GitHub từ nhánh vừa push vào
nhánh chính.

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
