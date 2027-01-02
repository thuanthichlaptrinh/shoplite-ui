# ShopLite UI

Frontend của ShopLite, một sàn thương mại điện tử thu gọn lấy cảm hứng từ Shopee. Backend nằm ở repo `shoplite-api`.

**Trạng thái:** đã có giao diện của cả ba app. Phần đã nối `shoplite-api`: toàn bộ app quản trị trừ Tổng quan; app người mua tới tìm kiếm; app người bán có đăng nhập, mở shop, hồ sơ shop. Phần còn lại dùng dữ liệu mẫu và có ghi rõ trên màn.

## Chạy

Bật `shoplite-api` trước: trong repo đó chạy `make init` lần đầu, những lần sau `make up`. Rồi chạy app cần dùng:

```bash
pnpm install
pnpm dev:buyer      # người mua:  http://localhost:5276
pnpm dev:seller     # người bán:  http://localhost:5275
pnpm dev:admin      # quản trị:   http://localhost:5274
```

**Đăng nhập** bằng tài khoản do `db:seed` của `shoplite-api` tạo. Mật khẩu là biến `SEED_…_PASSWORD` trong `compose.yml` hoặc `.env` của repo đó.

| Vào đâu   | Email                   | Mật khẩu                                            | Để xem                                                 |
| --------- | ----------------------- | --------------------------------------------------- | ------------------------------------------------------ |
| Quản trị  | `admin@shoplite.test`   | `SEED_ADMIN_PASSWORD`, phải đổi ở lần đăng nhập đầu | Mọi chức năng                                          |
| Quản trị  | `vanhanh@shoplite.test` | `SEED_SAMPLE_PASSWORD`                              | Việc hằng ngày, không có role                          |
| Quản trị  | `hotro@shoplite.test`   | `SEED_SAMPLE_PASSWORD`                              | Menu và nút ít đi theo quyền                           |
| Người bán | `chushop@example.test`  | `SEED_SAMPLE_PASSWORD`                              | Đã có shop                                             |
| Người mua | `nguoimua@example.test` | `SEED_SAMPLE_PASSWORD`                              | Hoặc tự đăng ký. Chưa có shop, nên dùng để thử mở shop |

Mở được cả ba app ở `localhost` hoặc `shoplite.localhost`. Dev server chuyển tiếp `/api` sang `http://127.0.0.1:3000`.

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

| App           | Ai dùng      | Tình trạng                                                         |
| ------------- | ------------ | ------------------------------------------------------------------ |
| `apps/admin`  | Quản trị sàn | Chạy bằng API. Tổng quan còn dùng dữ liệu mẫu                      |
| `apps/seller` | Chủ shop     | Đăng nhập, shop chạy bằng API. Sản phẩm, đơn hàng dùng dữ liệu mẫu |
| `apps/buyer`  | Người mua    | Chạy bằng API. Chi tiết sản phẩm, giỏ hàng chờ API                 |

Dùng tên, logo và ảnh của riêng mình, không dùng của Shopee.

## Tài liệu

- [Quy tắc code](docs/structure-rule.md)
- [Định nghĩa hoàn thành](docs/definition-of-done.md)
- Trong repo `shoplite-api`, thư mục `docs/`: `database.md`, `api-conventions.md`
- Repo `shoplite-doc`: đặc tả nghiệp vụ, danh sách màn hình, milestone, task
