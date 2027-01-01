---
name: build-screen
description: Dựng mới hoặc mở rộng một màn hình của shoplite-ui (admin, seller, buyer) theo spec. Dùng khi được yêu cầu làm một task M?-UI-??, thêm trang, form, bảng, hộp thoại hoặc sửa giao diện có sẵn.
---

# Dựng màn hình

Skill chỉ ghi trình tự. Luật nằm trong `docs/structure-rule.md`.

1. **Tìm spec** trong `../shoplite-doc`: dòng của màn ở `document-hub/project-overview/screen-list.csv`, rồi file spec. Cột Kế hoạch là `Đề xuất` thì chưa được duyệt: dừng và hỏi. Màn có ảnh ở `document-hub/project-overview/images/` thì mở ra xem.
2. **Tìm đồ có sẵn** theo thứ tự: mục "Component dùng chung" của `docs/structure-rule.md`, component của app, Ant Design. Chỉ viết mới khi cả ba đều không có. Thứ cần ở hai app thì đặt vào `packages/`.
3. **Viết từ dưới lên:** `types/`, `config/api-endpoint.ts`, `api/`, `lib/hooks/<feature>/`, `constants.ts`, cột bảng, form, route, `locales/` cả hai ngôn ngữ. Màn mẫu: `apps/admin/app/routes/product/product-list.tsx`.
4. **Đủ trạng thái:** đang tải, trống, lỗi có nút thử lại, thiếu quyền, đang gửi. Nút chưa có chức năng thì dùng `useComingSoon` hoặc ẩn đi.
5. **API đã có** thì làm theo skill `connect-api`. Chưa có thì tạm đọc `app/mocks/`, theo mục "Khi backend chưa có API" của `docs/structure-rule.md`.
6. **Xem tận mắt** ở chiều rộng 375, 820 và 1366, cả tiếng Việt lẫn tiếng Anh. Dùng dev server đang chạy, không mở cái thứ hai cho cùng một app.
7. **Kết thúc** bằng skill `done-check`.

Không commit, push hay đổi nhánh.
