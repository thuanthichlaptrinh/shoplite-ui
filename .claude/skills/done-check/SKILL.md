---
name: done-check
description: Kiểm tra trước khi báo một việc ở shoplite-ui đã xong. Dùng khi vừa sửa code hoặc giao diện và sắp báo kết quả, hoặc khi được hỏi đã xong chưa, đã thử chưa.
---

# Kiểm tra trước khi báo xong

Làm đúng `docs/definition-of-done.md`, gồm cả mục "Review". Chưa review thì chưa được báo xong. Rồi báo lại:

- Đã đổi gì, mỗi ý một dòng.
- `pnpm verify` ra sao, số test. Lỗi thì chép nguyên văn.
- Đã xem màn nào trên trình duyệt, với dữ liệu nào.
- Review tìm thấy gì, đã sửa gì.
- Việc chưa làm hoặc chưa kiểm tra được. Còn mục này thì không được nói là đã xong.
- Các lệnh commit để người dùng tự chạy: chia nhỏ theo nội dung, mỗi lệnh một khối, kiểu `feat:`, `fix:`, `refactor:`, `docs:`.

Không tự commit.
