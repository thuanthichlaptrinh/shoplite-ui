# ShopLite UI

Frontend của ShopLite, một sàn thương mại điện tử thu gọn lấy cảm hứng từ Shopee. Backend nằm ở repo `shoplite-api`.

**Trạng thái:** đã có giao diện của cả ba app, **chạy bằng dữ liệu mẫu, không cần backend**. Đăng ký, đăng nhập, người dùng, role, danh mục, sản phẩm của admin, trang chủ và tìm kiếm của người mua nối được API thật.

## Chạy

Chạy app nào thì dùng lệnh của app đó:

```bash
pnpm install
pnpm dev:buyer      # người mua:  http://localhost:5276
pnpm dev:seller     # người bán:  http://localhost:5275
pnpm dev:admin      # quản trị:   http://localhost:5274
```

**Vào trang quản trị:** chọn một tài khoản mẫu ở màn đăng nhập. "Nhân viên hỗ trợ" có ít quyền hơn, để xem menu và nút đổi theo quyền.

**Dùng API thật:** chạy `shoplite-api`, chép `.env.example` thành `.env` trong `apps/admin` hoặc `apps/buyer`, đặt `VITE_USE_API=true` rồi chạy lại app. Tài khoản quản trị đầu tiên do `pnpm db:seed` của `shoplite-api` tạo. Dev server chuyển tiếp `/api` sang `http://127.0.0.1:3000`.

`pnpm verify` chạy format, lint, kiểu, test và build.

## Tech stack

| Phần            | Công nghệ                                               |
| --------------- | ------------------------------------------------------- |
| Monorepo        | pnpm workspace, Turborepo                               |
| Nền tảng        | React 19, React Router 8 (chế độ SPA), Vite, TypeScript |
| UI              | Ant Design 6, Lucide cho icon                           |
| Bố cục          | Tailwind CSS 4                                          |
| Form            | antd Form                                               |
| Dữ liệu từ API  | TanStack Query, axios                                   |
| State giao diện | Zustand                                                 |
| Font            | Roboto                                                  |
| Ngôn ngữ        | Tiếng Việt, tiếng Anh                                   |

## Các app

| App           | Ai dùng      | Khi nào                                                                                              |
| ------------- | ------------ | ---------------------------------------------------------------------------------------------------- |
| `apps/admin`  | Quản trị sàn | Đăng nhập, người dùng, role, danh mục, sản phẩm nối được API thật; còn lại dùng dữ liệu mẫu          |
| `apps/seller` | Chủ shop     | Đã có giao diện, chờ nối API                                                                         |
| `apps/buyer`  | Người mua    | Đăng ký, đăng nhập, trang chủ, tìm kiếm nối được API thật. Phần chưa có API thì ẩn khi dùng API thật |

Dùng tên, logo và ảnh của riêng mình, không dùng của Shopee.

## Tài liệu

- [Quy tắc code](docs/structure-rule.md)
- [Định nghĩa hoàn thành](docs/definition-of-done.md)
- Trong repo `shoplite-api`, thư mục `docs/`: `database.md`, `api-conventions.md`
- Repo `shoplite-doc`: đặc tả nghiệp vụ, danh sách màn hình, milestone, task
