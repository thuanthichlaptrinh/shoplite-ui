# Quy tắc code frontend

## Cấu trúc

```text
apps/admin/app/
├── routes.ts, root.tsx
├── routes/<feature>/          # màn hình: ghép component, giữ state của màn
├── components/
│   ├── layouts/
│   ├── form/<feature>/        # comp-<feature>-form-modal.tsx
│   └── tables/columns/        # column-<feature>.tsx
├── api/api-<feature>.ts       # hàm gọi API
├── lib/hooks/<feature>/       # use-<feature>-list.ts, use-mutation-<feature>.ts
├── types/type-<feature>.ts
├── config/                    # endpoint, query key, menu, theme
└── locales/                   # mọi chuỗi hiển thị
packages/
├── api/                       # HTTP client, ApiError
├── shared/                    # type và hàm dùng chung
└── ui/                        # component dùng chung, không gọi API
```

Mỗi khu vực là một app. `apps/seller` và `apps/buyer` tạo khi tới tính năng đầu tiên của nó. Thứ gì cần ở hai app thì chuyển vào `packages/`, không copy.

## Gọi API

Màn hình → hook → `api-<feature>.ts` → `httpApi`. Không gọi `fetch` hay `axios` trong component.

- URL khai báo ở `config/api-endpoint.ts`, query key ở `config/query-setting.ts`.
- Dữ liệu từ API nằm trong TanStack Query, không chép sang state khác. Zustand chỉ thêm khi có state giao diện dùng chung, ví dụ phiên đăng nhập ở GĐ 2.
- Mutation xong thì invalidate danh sách liên quan, kể cả khi lỗi.
- Form sửa gửi `lock_version` của lần đọc lúc mở form, không lấy bản mới tải lại.

## Form và lỗi

- `name` của `Form.Item` trùng tên trường API (`parent_id`), để `applyFormError` đưa lỗi về đúng ô.
- Lỗi không thuộc ô nào thì hiện bằng `message.error(getErrorMessage(error))`.
- `message` và `modal` lấy từ `App.useApp()`.

## Giao diện

- Component và state của control dùng Ant Design. Bố cục và khoảng cách dùng Tailwind.
- Không dùng `style={{}}`. Màu riêng khai báo `--app-*` trong `app.css` và dùng dạng `text-(--app-primary)`.
- Màu chủ đạo của antd đặt ở `config/antd-config.ts`, không ghi đè CSS từng component.
- Chuỗi hiển thị đi qua `translate` hoặc `translateError`. Thêm `message_key` mới ở API thì thêm câu tương ứng vào `locales/vi.ts`.
- Cột của bảng khai báo ở `components/tables/columns/`, không viết thẳng trong màn hình.

## Test

Chỉ test hàm thuần có logic đáng kể, đặt ở `tests/` của app hoặc package đó.
