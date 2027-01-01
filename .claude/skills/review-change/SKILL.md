---
name: review-change
description: Review thay đổi của shoplite-ui như người không viết ra nó, chỉ báo lỗi, không sửa. Dùng khi được yêu cầu review nhánh, diff, PR, commit hoặc code vừa viết.
---

# Review thay đổi

Chỉ đọc và báo cáo.

1. **Phạm vi.** Mặc định là thay đổi chưa commit: `git diff HEAD` và file mới từ `git ls-files --others --exclude-standard`. Review nhánh: `git diff --stat main...HEAD` trước, rồi đọc từng nhóm file. Không có thay đổi thì nói vậy và dừng.
2. **Đối chiếu** với `docs/structure-rule.md` và spec màn hình trong `../shoplite-doc`. Không tự soát những gì `pnpm verify` đã bắt. Xem kỹ:
   - Component, hàm, constant viết mới mà đã có sẵn.
   - Mutation không làm mới danh sách liên quan; form gửi `lock_version` tải lại thay vì bản lúc mở form.
   - Thiếu trạng thái trống, lỗi, đang tải, thiếu quyền.
   - Dữ liệu mẫu lẫn vào màn dùng API thật; tham số API chưa hỗ trợ.
   - `translate` gọi ngoài lúc render, nên đổi ngôn ngữ mà chữ không đổi.
   - Chữ thiếu ở `en.ts`, nút chỉ có icon mà không có tên đọc.
3. **Trước khi báo**, mở lại từng `file:line` và thử bác bỏ lỗi đó. Không đứng vững thì bỏ.
4. **Báo cáo.** Mỗi lỗi: `file:line`, mức độ (chặn, nên sửa, nhỏ), người dùng gặp gì, cách sửa. Nặng trước. Kết bằng một dòng: cần sửa trước khi commit, hay dùng được. Không có lỗi thì ghi rõ đã xem những gì.
