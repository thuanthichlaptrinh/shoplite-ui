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
├── config/                    # endpoint, query key, menu, theme, số dòng mỗi trang
└── locales/                   # mọi chuỗi hiển thị
packages/
├── api/                       # HTTP client, ApiError
├── shared/                    # type, hàm, constant dùng chung; có `cn()`
└── ui/                        # component dùng chung, không gọi API
```

Mỗi khu vực là một app: `admin`, `seller`, `buyer`. Thứ gì cần ở hai app thì chuyển vào `packages/`, không copy. Khung trang quản trị dùng chung là `CompAppShell` của `@repo/ui`.

## Component dùng chung

Tìm ở đây trước khi viết mới. Thứ tự chọn: `@repo/ui`, component của app, Ant Design, tự viết.

| Cần                         | Dùng                                                                     | Lo sẵn                                                     |
| --------------------------- | ------------------------------------------------------------------------ | ---------------------------------------------------------- |
| Nút                         | `CompButton`                                                             | Nút có `loading` thì bấm đúp chỉ tính một lần              |
| Nút icon trên dòng của bảng | `CompIconAction`                                                         | Chú thích, tên đọc kèm đối tượng                           |
| Bảng                        | `CompTable`                                                              | Phân trang từ API (`paging`), trạng thái trống, cuộn ngang |
| Hộp thoại                   | `CompModal`                                                              | Mở sẵn, nút Hủy, `danger` cho nút đỏ                       |
| Hỏi xác nhận                | `useConfirm`                                                             | Nút Hủy, chờ xong mới đóng                                 |
| Cảnh báo chưa lưu           | `CompLeaveGuard`                                                         | Cả khi đóng tab                                            |
| Tải lỗi, không có trang     | `CompLoadError`, `CompNotFoundPage`                                      | Câu chữ hai ngôn ngữ                                       |
| Lỗi cả trang, mất kết nối   | `CompAppError`                                                           | Dùng trong `ErrorBoundary` của `root.tsx`                  |
| Trang vượt quá trang cuối   | `usePageInRange`                                                         | `CompTable` đã gọi sẵn; tự lùi về trang cuối               |
| Đầu trang, khung nội dung   | `CompPageHeader`, `CompCard`                                             |                                                            |
| Nhãn trạng thái, ảnh        | `CompStatus`, `CompImage`                                                | Ảnh "Chưa có ảnh" khi link trống hoặc hỏng                 |
| Tổng quan                   | `CompTipBanner`, `CompCountCards`, `CompSalesPanel`, `CompOverviewStrip` |                                                            |

- ESLint chặn `Button`, `Table`, `Modal` của antd trong app, và chặn nối class bằng template literal: dùng `cn()`.
- Component của `@repo/ui` không gọi API. Chữ riêng của nó nằm ở `packages/ui/src/locales/texts.ts`.
- Trong `packages/ui/src`, file xếp theo loại: `button/`, `table/`, `modal/`, `layout/`, `error/`, `dashboard/`.

## Constant

Không viết thẳng giới hạn, regex, URL hay danh sách trường trong component. Chỗ đặt:

| Loại                                                                      | Chỗ đặt                                                  |
| ------------------------------------------------------------------------- | -------------------------------------------------------- |
| Của một tính năng                                                         | `components/<nhóm>/<feature>/constants.ts`, chỉ một file |
| Một trường nhập ở nhiều màn hoặc nhiều app: email, mật khẩu, tên sản phẩm | `packages/shared/src/constants/`                         |
| URL API                                                                   | `config/api-endpoint.ts`                                 |
| Query key, số dòng mỗi trang                                              | `config/query-setting.ts`                                |
| Type và các giá trị của nó                                                | `types/type-<feature>.ts`                                |

Giới hạn phải bằng đúng giới hạn của API. Lớp CSS chỉ dùng trong một file thì để ở đầu file đó.

## Gọi API

Màn hình → hook → `api-<feature>.ts` → `httpApi`. Không gọi `fetch` hay `axios` trong component.

- `api-<feature>.ts` gồm các hàm, mỗi hàm một API, chỉ gọi `httpApi`. Trên mỗi hàm ghi mã API của spec và một câu mô tả:

  ```ts
  /** AD-02-API-02: with the description, and the lock_version a form must start from. */
  export function apiGetProductDetail(id: number, signal?: AbortSignal): Promise<TypeProductDetailResponse> {
    return httpApi.get<TypeProductDetailResponse>(API_ENDPOINT.products.detail(id), { signal });
  }
  ```

- Kiểu gửi lên và trả về đặt tên trong `types/type-<feature>.ts`: `TypeProductSaveRequest`, `TypeProductListResponse`. Kiểu trả về dựng từ `TypeDataResponse<T>` hoặc `TypePaginatedResponse<T>`. Không viết generic lồng nhau trong file api.
- Hàm đọc nhận `signal`, hook truyền vào từ `queryFn: ({ signal }) => …`, để request cũ bị hủy khi đổi trang hoặc bộ lọc.
- Mỗi query một file hook: `use-product-list.ts`, `use-user-detail.ts`.
- Mutation của một tính năng nằm trong `use-mutation-<feature>.ts`, trả về `mutationCreate`, `mutationUpdate`, `mutationDelete`. Hook nhận `form`, tự báo thành công và đưa lỗi vào đúng ô. Component chỉ lo đóng hộp thoại.
- Trong `onSuccess`, `onError` gọi `message` thì phải có ngoặc nhọn. `message.success()` là promise chỉ xong khi thông báo biến mất; trả nó về thì mutation chờ thêm 3 giây.

- Đọc trang, từ khóa, id từ thanh địa chỉ bằng `readPositive`, `readKeyword`, để giá trị API không nhận thì bị bỏ hoặc cắt bớt.
- URL khai báo ở `config/api-endpoint.ts`, query key ở `config/query-setting.ts`.
- Dữ liệu từ API nằm trong TanStack Query, không chép sang state khác. Zustand chỉ dùng cho state chung nhiều màn, ví dụ giỏ hàng tạm ở `apps/buyer/app/lib/store/cart-store.ts`.
- Mutation xong thì invalidate danh sách liên quan, kể cả khi lỗi.
- Form sửa gửi `lock_version` của lần đọc lúc mở form, không lấy bản mới tải lại. Dữ liệu tự tải lại khi quay lại tab, nên không lấy `lock_version` làm `key` và không thay form bằng `CompLoadError` theo `isError`: chữ đang gõ sẽ mất. Mẫu: `shop-profile.tsx`.

### Khi backend chưa có API

- **Không có chế độ chạy mẫu song song với API.** Phần đã có API thì chỉ gọi API. Muốn có dữ liệu để xem thì thêm vào `prisma/seeds/<module>.data.ts` của `shoplite-api` rồi chạy seed.
- **Màn chưa có API nào** thì hàm trong `app/api/` tạm đọc `app/mocks/`, cùng kiểu trả về với spec và bọc bằng `respondData(...)`. Chỉ `app/api/` được import `app/mocks/` (ESLint kiểm tra). Màn đó đặt `CompSampleNotice` ở đầu để không ai tưởng là số thật. Khi có API: thay thân hàm bằng `httpApi`, xóa mẫu.
- **Màn có API một phần** thì ẩn phần còn lại bằng `app/config/features.ts`. API có phần nào thì đổi dòng đó thành `true`.
- API trả 422 khi gặp tham số chưa hỗ trợ, nên chỉ gửi những tham số nó đã có.

## Đăng nhập và quyền

Phần chung nằm ở `createAuthSession` của `@repo/api`. Mỗi app tạo một `session` trong `app/api/session.ts`.

- **Access token chỉ nằm trong bộ nhớ.** Không ghi token hay mật khẩu vào `localStorage`, `sessionStorage`, log.
- **Tự đổi token:** `httpApi` gặp `UNAUTHENTICATED` thì đổi token rồi gửi lại một lần. Màn hình không phải làm gì. Mỗi lúc chỉ một tab đổi token, vì server coi token dùng hai lần là bị đánh cắp.
- **Chặn trang:** admin dùng `requireStaff` ở layout, và khai báo quyền của trang trong `config/page-access.ts`. Trang mới mà quên khai báo thì ai vào được admin cũng thấy.
- **App người bán** dùng `requireSeller`: chưa có shop thì chỉ vào được `/open-shop`; vừa mở shop thì tự đổi token để nhận vai trò `SELLER`. Loader đọc dữ liệu bằng `queryClient.fetchQuery`, cùng `queryOptions` với hook.
- **Ẩn nút, ẩn menu:** `useCan()('role.manage')`. Việc này chỉ để gọn giao diện; server luôn kiểm tra lại.
- **Quay lại trang cũ sau khi đăng nhập:** dùng `loginPath` và `readReturnPath` của `@repo/shared`, đã chặn địa chỉ dẫn ra ngoài.
- **Mỗi app một phiên:** `createAuthApi(url, 'admin')` gửi header `X-App`, nên mở hai app trên cùng trình duyệt không làm văng nhau.
- **Đăng xuất** ở một tab thì các tab khác cũng thoát. `onSignedOut` xóa dữ liệu đã tải, để người dùng sau không thấy dữ liệu của người trước.
- Quyền mới của backend thì thêm vào `types/type-role.ts` và nhóm `permission` trong `locales/`.

## Form và lỗi

- `name` của `Form.Item` trùng tên trường API (`parent_id`), để `applyFormError` đưa lỗi về đúng ô.
- Lỗi không thuộc ô nào thì hiện bằng `message.error(getErrorMessage(error))`.
- `message` lấy từ `App.useApp()`. Hỏi xác nhận thì dùng `useConfirm`.

## Giao diện

- Ảnh lấy từ dữ liệu dùng `CompImage` của `@repo/ui`. Link trống hoặc hỏng thì tự hiện ảnh "Chưa có ảnh".
- Icon lấy từ `lucide-react`, mỗi icon `size-4` tới `size-5`. Font là Roboto, khai báo ở `packages/ui/src/styles/fonts.css`.
- Dòng `@layer` đầu `app.css` phải giữ nguyên thứ tự. Nhờ nó Tailwind đè được CSS chung của antd, nếu thiếu thì mọi link thành màu xanh.
- Chức năng chưa làm thì báo bằng `useComingSoon`, không để nút bấm không có phản hồi.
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
