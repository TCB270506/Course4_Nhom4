# Kết quả test tay – US-02 (Giao người phụ trách và hạn chót)

Ngày test: 2026-12-02 · Môi trường: Windows 11, Node 24.19, Chromium (browser pane) · nhánh `feat/us-02-assignee-due-date`
Người test: <điền tên người kiểm tra>

## Acceptance criteria

| AC | Cách kiểm tra | Kết quả |
|---|---|---|
| AC1 | Thêm task "Viet PRD", assignee "Lan", due date 15/12/2026 → reload trang | Dòng hiện "Lan · Hạn: 15/12/2026"; sau reload vẫn còn ✅ |
| AC2 (UI – thêm) | Gõ ngày không tồn tại 31/02/2026 vào ô Due date (input `value=""`, `validity.badInput=true`), bấm Add | Hiện "Due date is invalid", **0 request** gửi đi, danh sách không đổi ✅ |
| AC2 (UI – sửa) | Edit task "Viet PRD", đổi ngày thành 31/02/2026, bấm Save | Hiện "Due date is invalid", 0 request, task giữ ngày cũ ✅ |
| AC2 (API) | `POST {"title":"x","dueDate":"2026-13-40"}` và `{"title":"x","dueDate":"2026-02-31"}` | 400 `{"error":"Due date is invalid"}` cả hai ✅ |
| AC3 | Thêm task với assignee chỉ có dấu cách `"  "` | Dòng hiện "Chưa giao" (assignee lưu là `null`) ✅ |

## Trước khi sửa (trên `main`)
Ngày 31/02/2026 trong ô date cho `value = ""` → client gửi `dueDate: ""` → API hiểu là "không có hạn" và lưu task
**không có hạn chót, không báo lỗi** → AC2 không đạt ở giao diện.

## Kiểm tra thêm
| Kiểm tra | Kết quả |
|---|---|
| `POST {"title":"Leap test","dueDate":"2028-02-29"}` (năm nhuận) | 201, lưu `2028-02-29T00:00:00.000Z` |
| `npm run typecheck` | OK, 0 lỗi |
