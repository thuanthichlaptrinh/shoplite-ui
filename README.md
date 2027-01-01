# ShopLite UI

Frontend của ShopLite, một sàn thương mại điện tử thu gọn lấy cảm hứng từ Shopee. Backend nằm ở repo `shoplite-api`.

**Trạng thái:** giai đoạn 1. Có `apps/admin` với trang quản lý danh mục.

## Chạy

Chạy `shoplite-api` trước, rồi:

```bash
pnpm install
pnpm dev:admin      # http://localhost:5274
```

Dev server chuyển tiếp `/api` sang `http://127.0.0.1:3000`, nên không cần file `.env`. `pnpm verify` chạy format, lint, kiểu, test và build.

## Tech stack

| Phần            | Công nghệ                                               |
| --------------- | ------------------------------------------------------- |
| Monorepo        | pnpm workspace, Turborepo                               |
| Nền tảng        | React 19, React Router 8 (chế độ SPA), Vite, TypeScript |
| UI              | Ant Design 6, `@ant-design/icons`                       |
| Bố cục          | Tailwind CSS 4                                          |
| Form            | antd Form                                               |
| Dữ liệu từ API  | TanStack Query, axios                                   |
| State giao diện | Zustand, thêm ở GĐ 2                                    |

## Các app

| App           | Ai dùng      | Khi nào                    |
| ------------- | ------------ | -------------------------- |
| `apps/admin`  | Quản trị sàn | Đã có                      |
| `apps/seller` | Chủ shop     | GĐ 3                       |
| `apps/buyer`  | Người mua    | Khi làm danh sách sản phẩm |

Dùng tên, logo và ảnh của riêng mình, không dùng của Shopee.

## Tài liệu

- [Quy tắc code](docs/structure-rule.md)
- Trong repo `shoplite-api`, thư mục `docs/`: `roadmap.md`, `database.md`, `api-conventions.md`
