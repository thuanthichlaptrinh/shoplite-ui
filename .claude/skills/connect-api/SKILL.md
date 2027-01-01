---
name: connect-api
description: Nối một màn hình đang chạy dữ liệu mẫu của shoplite-ui với shoplite-api. Dùng khi backend vừa có API mới, hoặc khi được yêu cầu nối API, bỏ mock, dùng dữ liệu thật.
---

# Nối màn hình với API

1. **Xem hợp đồng thật**, không đoán từ dữ liệu mẫu: spec của API trong `../shoplite-doc`, file `.yml` trong `../shoplite-api/docs/bruno-api`, hoặc `/docs` khi API đang chạy. Ghi ra các trường và tham số mà giao diện cần nhưng API chưa có.
2. **Khai báo** URL ở `config/api-endpoint.ts`, sửa `types/` theo API. Trường chỉ dữ liệu mẫu có thì để tùy chọn.
3. **Trong `api/api-<feature>.ts`** viết bản gọi thật cạnh bản mẫu, chọn theo `VITE_USE_API`, rồi xuất từng hàm `apiGetXxx`. Hook và màn hình không cần biết đang dùng bản nào.
4. **Phần API chưa có** thì ẩn khi dùng API thật (`app/config/features.ts` ở buyer, `HAS_MARKETPLACE` ở admin). Không trộn dữ liệu mẫu vào dữ liệu thật. Chỉ gửi tham số API đã hỗ trợ, vì tham số lạ bị trả 422.
5. **Lỗi:** mỗi `message_key` và mã lỗi trong spec phải có câu dịch ở `locales/` cả hai ngôn ngữ.
6. **Thử cả hai bản.** Dữ liệu mẫu trên dev server đang chạy. API thật thì build với `VITE_USE_API=true`, không mở thêm dev server. Nhớ thử: nhập sai, trùng, hai người cùng sửa (409), thiếu quyền, mất mạng.
7. **Kết thúc** bằng skill `done-check`.

Không commit, push hay đổi nhánh.
