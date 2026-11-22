# Liên kết Google Sheet ↔ feature file

## Quy ước ID

- `TC-xxx` — dành riêng cho test case nhập từ Google Sheet của team khi
  áp dụng framework này vào một dự án thật.
- `TC-DEMO-00x` — dành riêng cho các test case mẫu/demo đi kèm sẵn trong
  framework này (ví dụ `TC-DEMO-001`, `TC-DEMO-002`). Hai dải ID không bao
  giờ trùng nhau, nên khi thêm test case thật từ dự án sẽ không đụng với
  các demo có sẵn.

## Quy ước comment trong file `.feature`

Mỗi file `.feature` phải có một dòng comment ghi ID tương ứng, ngay sau
dòng `Feature:`:

```gherkin
Feature: Tên tính năng
  # TC-001
```

Đây là cách tra cứu chéo thủ công: nhìn vào file `.feature` biết nó ứng
với dòng nào trong Google Sheet, và ngược lại. Không có đồng bộ tự động
giữa hai nơi.

## Tiêu chí "tốt nghiệp" lên automation

Một test case chỉ được viết thành Gherkin và gửi pull request khi đã thoả
**cả ba điều kiện**:

- [ ] Đã test thủ công **ít nhất 3 vòng liên tiếp**.
- [ ] Trong cả 3 vòng đó, **các bước thực hiện không đổi** (không phải
      sửa lại cách test vì tính năng thay đổi).
- [ ] Không còn bug nào đang mở liên quan đến tính năng đó.

Con số 3 vòng là mặc định ban đầu — người phụ trách quy trình QA có thể
điều chỉnh sau khi có thêm kinh nghiệm thực tế.
