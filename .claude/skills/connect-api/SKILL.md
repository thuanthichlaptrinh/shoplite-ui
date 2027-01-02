---
name: connect-api
description: Nối một màn hình đang chạy dữ liệu mẫu của shoplite-ui với shoplite-api. Dùng khi backend vừa có API mới, hoặc khi được yêu cầu nối API, bỏ mock, dùng dữ liệu thật.
---

# Nối màn hình với API

1. **Xem hợp đồng thật**, không đoán từ dữ liệu mẫu: spec của API trong `../shoplite-doc`, file `.yml` trong `../shoplite-api/docs/bruno-api`, hoặc `/docs` khi API đang chạy. Ghi ra các trường và tham số mà giao diện cần nhưng API chưa có.
2. **Khai báo** URL ở `config/api-endpoint.ts`, sửa `types/` theo API. Trường chỉ dữ liệu mẫu có thì để tùy chọn.
3. **Trong `api/api-<feature>.ts`** thay thân từng hàm bằng lời gọi `httpApi`, ghi mã API của spec ở trên hàm. Hook và màn hình không phải đổi. Xóa phần tương ứng trong `app/mocks/` và `CompSampleNotice` của màn đó; không giữ bản mẫu song song.
4. **Dữ liệu để xem** thì thêm vào `prisma/seeds/<module>.data.ts` của `../shoplite-api`. Seed phải chạy lại được nhiều lần.
5. **Phần API chưa có** thì ẩn bằng `app/config/features.ts`. Chỉ gửi tham số API đã hỗ trợ, vì tham số lạ bị trả 422.
6. **Lỗi:** mỗi `message_key` và mã lỗi trong spec phải có câu dịch ở `locales/` cả hai ngôn ngữ.
7. **Thử** trên dev server đang chạy, với API và dữ liệu từ seed. Nhớ thử: nhập sai, trùng, hai người cùng sửa (409), thiếu quyền, API tắt.
8. **Kết thúc** bằng skill `done-check`.

Không commit, push hay đổi nhánh.
