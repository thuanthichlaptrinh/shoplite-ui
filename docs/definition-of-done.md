# Định nghĩa hoàn thành

Chỉ nói "xong" khi mọi dòng áp dụng được đã đạt, với bằng chứng vừa chạy.

## Kiểm tra

| Khi                         | Làm                                                                                  |
| --------------------------- | ------------------------------------------------------------------------------------ |
| Luôn luôn                   | `pnpm verify`: format, lint, kiểu, test, build                                       |
| Đổi giao diện               | Mở màn đó trên trình duyệt, ở chiều rộng 375, 820, 1366. Trang không được cuộn ngang |
| Đổi chữ                     | Xem cả tiếng Việt và tiếng Anh                                                       |
| Đổi `api/`, hook, form      | Thử thành công, nhập sai, và lỗi từ API                                              |
| Màn có API                  | Thử với `shoplite-api` đang chạy và dữ liệu từ seed, gồm cả lúc API tắt              |
| Đổi component ở `packages/` | Xem lại ít nhất một màn ở mỗi app dùng nó                                            |
| Refactor                    | Giao diện và hành vi giữ nguyên; so ảnh trước và sau                                 |

Console của trình duyệt không được có lỗi mới. Không xóa test hay nới lint để lấy kết quả xanh.

## Đổi gì thì sửa doc nào

| Đổi                                  | `shoplite-doc`                                    | Repo này                                        |
| ------------------------------------ | ------------------------------------------------- | ----------------------------------------------- |
| Thành phần, sự kiện, thông báo       | Spec của màn hình                                 |                                                 |
| Thêm màn, nối API                    | `screen-list.csv`, `04-current-result.md`         | `README.md` nếu đổi phần nào dùng được API thật |
| Giao diện đổi rõ rệt                 | Ảnh trong `document-hub/project-overview/images/` |                                                 |
| Xong một task                        | `task-db/tasks.md`                                |                                                 |
| Component dùng chung, cách viết code |                                                   | `docs/structure-rule.md`                        |
| Biến môi trường                      |                                                   | `.env.example`, `README.md`                     |

## Review

**Làm xong mà chưa review thì chưa tính là hoàn thành.** Sau khi mọi kiểm tra đã xanh:

1. Đọc lại **toàn bộ** thay đổi, kể cả file mới: `git diff HEAD` và `git ls-files --others --exclude-standard`. Dùng skill `review-change`.
2. Chỗ nào nghi ngờ thì viết test hoặc chạy thử để chứng minh, không đoán.
3. Sửa lỗi tìm được, rồi chạy lại các kiểm tra.
4. Khi báo kết quả, ghi đã tìm thấy gì và đã sửa gì.
