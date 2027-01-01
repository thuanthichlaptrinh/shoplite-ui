# ShopLite UI

- Trước khi viết code: `docs/structure-rule.md`. Màn mẫu: `apps/admin/app/routes/product/product-list.tsx`.
- Hợp đồng API nằm ở repo `shoplite-api`, file `docs/api-conventions.md`.
- Đăng nhập, token và quyền: mục "Đăng nhập và quyền" trong `docs/structure-rule.md`.
- Không mở thêm dev server cho một app đang chạy: hai server dùng chung bộ đệm Vite và làm hỏng nhau.
- Trước khi báo xong: `docs/definition-of-done.md`.
- Không commit, push hay đổi nhánh. Người dùng tự làm.

| Việc                        | Skill trong `.claude/skills/` |
| --------------------------- | ----------------------------- |
| Dựng hoặc sửa màn hình      | `build-screen`                |
| Nối màn với API thật        | `connect-api`                 |
| Kiểm tra trước khi báo xong | `done-check`                  |
| Review thay đổi             | `review-change`               |
