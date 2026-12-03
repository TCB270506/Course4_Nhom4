# Kết quả test tay – US-03 (Cập nhật trạng thái)

Ngày test: 2026-12-02 · Môi trường: Windows 11, Node 24.19, Chromium (browser pane) · nhánh `feat/us-03-inline-status`
Người test: <điền tên người kiểm tra>

## Acceptance criteria

| AC | Cách kiểm tra | Kết quả |
|---|---|---|
| AC1 | Task "Viet PRD" đang "To do": chọn "In progress" ở ô trạng thái ngay trên dòng → reload trang | Dòng hiện "In progress" (nền vàng); Network có đúng 1 request `PUT /api/tasks/2` body `{"status":"in_progress"}`; sau reload vẫn là "In progress" ✅ |
| AC2 | `PUT /api/tasks/2 {"status":"later"}` | 400 `{"error":"Status must be one of: todo, in_progress, done"}`; `GET /api/tasks/2` vẫn là `in_progress` ✅ |

## Kiểm tra thêm
| Kiểm tra | Kết quả |
|---|---|
| Đổi trạng thái của task đã bị xóa ở tab khác (API trả 404) | Dưới dòng hiện "Task not found", ô chọn quay về giá trị cũ "To do" ✅ |
| Chỉ gửi `status` khi đổi trên dòng (không ghi đè title/assignee/dueDate) | Body PUT chỉ có `{"status": ...}` ✅ |
| NFR2: viewport 375 px | `scrollWidth` = 375 → không có thanh cuộn ngang ✅ |
| `npm run typecheck` | OK, 0 lỗi |
