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

Mỗi khu vực là một app: `admin`, `seller`, `buyer`. Thứ gì cần ở hai app thì chuyển vào `packages/`, không copy. Khung trang quản trị dùng chung là `CompAppShell` của `@repo/ui`.

## Gọi API

Màn hình → hook → `api-<feature>.ts` → `httpApi`. Không gọi `fetch` hay `axios` trong component.

- URL khai báo ở `config/api-endpoint.ts`, query key ở `config/query-setting.ts`.
- Dữ liệu từ API nằm trong TanStack Query, không chép sang state khác. Zustand chỉ dùng cho state chung nhiều màn, ví dụ giỏ hàng tạm ở `apps/buyer/app/lib/store/cart-store.ts`.
- Mutation xong thì invalidate danh sách liên quan, kể cả khi lỗi.
- Form sửa gửi `lock_version` của lần đọc lúc mở form, không lấy bản mới tải lại.

### Khi backend chưa có API

Dữ liệu mẫu nằm trong `app/mocks/`, và **chỉ `app/api/` được import nó** (ESLint kiểm tra). Phần đã có API thật thì `app/api/` chọn giữa API và dữ liệu mẫu theo `VITE_USE_API`. Hàm trong `app/api/` có sẵn kiểu trả về của API thật, nên khi nối chỉ thay thân hàm rồi xóa `mocks/`.

## Đăng nhập và quyền

Phần chung nằm ở `createAuthSession` của `@repo/api`. Mỗi app tạo một `session` trong `app/api/session.ts`.

- **Access token chỉ nằm trong bộ nhớ.** Không ghi token hay mật khẩu vào `localStorage`, `sessionStorage`, log.
- **Tự đổi token:** `httpApi` gặp `UNAUTHENTICATED` thì đổi token rồi gửi lại một lần. Màn hình không phải làm gì. Mỗi lúc chỉ một tab đổi token, vì server coi token dùng hai lần là bị đánh cắp.
- **Chặn trang:** admin dùng `requireStaff` ở layout, và khai báo quyền của trang trong `config/page-access.ts`. Trang mới mà quên khai báo thì ai vào được admin cũng thấy.
- **Ẩn nút, ẩn menu:** `useCan()('role.manage')`. Việc này chỉ để gọn giao diện; server luôn kiểm tra lại.
- **Quay lại trang cũ sau khi đăng nhập:** dùng `loginPath` và `readReturnPath` của `@repo/shared`, đã chặn địa chỉ dẫn ra ngoài.
- **Đăng xuất** phải gọi `queryClient.clear()`, để người dùng sau không thấy dữ liệu của người trước.
- Quyền mới của backend thì thêm vào `types/type-role.ts` và nhóm `permission` trong `locales/`.

## Form và lỗi

- `name` của `Form.Item` trùng tên trường API (`parent_id`), để `applyFormError` đưa lỗi về đúng ô.
- Lỗi không thuộc ô nào thì hiện bằng `message.error(getErrorMessage(error))`.
- `message` và `modal` lấy từ `App.useApp()`.

## Giao diện

- Ảnh lấy từ dữ liệu dùng `CompImage` của `@repo/ui`. Link trống hoặc hỏng thì tự hiện ảnh "Chưa có ảnh".
- Icon lấy từ `lucide-react`, mỗi icon `size-4` tới `size-5`. Font là Roboto, khai báo ở `packages/ui/src/styles/fonts.css`.
- Dòng `@layer` đầu `app.css` phải giữ nguyên thứ tự. Nhờ nó Tailwind đè được CSS chung của antd, nếu thiếu thì mọi link thành màu xanh.
- Chức năng chưa làm thì báo bằng `useComingSoon`, không để nút bấm không có phản hồi.
- Khối dashboard (`CompTipBanner`, `CompCountCards`, `CompSalesPanel`, `CompOverviewStrip`, `CompCard`) dùng chung cho admin và seller, lấy từ `@repo/ui`.
- Modal luôn nằm giữa màn hình, đã đặt sẵn trong `AntdProvider`. Không chỉnh riêng từng modal.
- Hành động ngăn người khác bán hàng hoặc xóa dữ liệu thì hỏi xác nhận; hành động khôi phục thì không.

- Component và state của control dùng Ant Design. Bố cục và khoảng cách dùng Tailwind.
- Không dùng `style={{}}`. Màu riêng khai báo `--app-*` trong `app.css` và dùng dạng `text-(--app-primary)`.
- Màu chủ đạo của antd đặt ở `config/antd-config.ts`, không ghi đè CSS từng component.
- Chuỗi hiển thị đi qua `translate` hoặc `translateError`, không viết thẳng trong component.
- Cột của bảng khai báo ở `components/tables/columns/`, không viết thẳng trong màn hình.

## Đa ngôn ngữ

- Mỗi app có `locales/vi.ts` và `locales/en.ts`. Thêm khóa ở `vi.ts` mà quên `en.ts` thì `pnpm typecheck` báo lỗi.
- Đổi ngôn ngữ không tải lại trang, nên **gọi `translate` lúc render**. Không cất kết quả vào hằng ở đầu file; cần danh sách cố định thì viết hàm `getXxx()`.
- Mỗi route và layout gọi `useLocale()` ở dòng đầu. Component con tự cập nhật theo.
- Form có validation thì gọi `useRevalidateOnLocale(form)` để câu báo lỗi đổi theo.
- Chữ do người dùng nhập (tên sản phẩm, mô tả) không dịch.

## Hiệu năng

- Chỗ chờ dữ liệu phải giữ sẵn chiều cao, để nội dung không nhảy khi dữ liệu về.
- Ảnh trong danh sách dài dùng `loading="lazy"`. Link tới trang chi tiết dùng `prefetch="intent"`.
- Biểu đồ đơn giản vẽ bằng SVG, chưa thêm thư viện biểu đồ.

## Test

Chỉ test hàm thuần có logic đáng kể, đặt ở `tests/` của app hoặc package đó.
