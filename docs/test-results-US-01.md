# Kết quả test tay – US-01 (CRUD Task)

Ngày test: 2026-11-30 · Môi trường: Windows 11, Node 24.19, npm 11.17 · `npm run dev` (client :5173, API :3000)
Người test: <QA/Test lead điền tên>

## Bảng CRUD (theo Lab 02 – Part C, bước 6)

| # | Thao tác | Kết quả mong đợi | Kết quả thực tế | Đạt? |
|---|---|---|---|---|
| 1 | Tạo task "Viết PRD", assignee "Lan", hạn 15/12/2026 trên giao diện | Hiện trong danh sách; F5 vẫn còn | Hiện đầu danh sách "Lan · Hạn: 15/12/2026 · To do"; sau reload vẫn còn | ✅ |
| 2 | Bấm Add khi title rỗng | Hiện lỗi; API trả về 400 `{ "error": ... }` | UI hiện "Title is required", không gửi request; `POST {"title":""}` → 400 `{"error":"Title is required"}` | ✅ |
| 3 | Sửa title thành "Hop nhom tuan 1", status "In progress" | Danh sách cập nhật; F5 vẫn giữ giá trị mới | Cập nhật ngay; sau reload vẫn là giá trị mới | ✅ |
| 4 | Xóa task (confirm) | Biến mất khỏi danh sách và khỏi DB | Biến mất; `GET /api/tasks/3` → 404 | ✅ |
| 5 | `GET /api/tasks/<id-không-tồn-tại>` | 404 | `{"error":"Task not found"}` [404] | ✅ |

## Kiểm tra API bổ sung (curl qua proxy Vite và trực tiếp :3000)

| Request | Kết quả |
|---|---|
| `POST {"title":"Workshop AI","assignee":"Lan","dueDate":"2026-12-15"}` | 201, trả về task có id |
| `POST {}` | 400 `Title is required` |
| `POST {"title":"x","dueDate":"2026-13-40"}` | 400 `Due date is invalid` |
| `POST {"title":"x","status":"later"}` | 400 `Status must be one of: todo, in_progress, done` |
| `POST` body JSON hỏng | 400 `Request body must be valid JSON` |
| `PUT /:id {"title":"Workshop AI v2","status":"in_progress","dueDate":""}` | 200, dueDate = null |
| `PUT /:id {"title":""}` | 400 `Title is required` |
| `DELETE /:id` | 204 |
| `PUT` / `GET` id đã xóa | 404 `Task not found` |
| `GET /api/tasks/abc` | 400 `Invalid id` |

## Phi chức năng
- NFR2: ở viewport 375 px, `scrollWidth` = 375 → không có thanh cuộn ngang. ✅

## Lệnh trong CLAUDE.md đã chạy thử
| Lệnh | Kết quả |
|---|---|
| `npm install` | OK |
| `npm run db:migrate -- --name init` | OK, tạo migration `..._init` |
| `npm run dev` | OK, client :5173, API :3000 |
| `npm run typecheck` | OK, 0 lỗi |
| `npm run build` | OK |
| `npm run db:generate -w server` | OK khi `npm run dev` đã dừng; báo EPERM trên Windows nếu dev đang chạy (đã ghi vào README) |
| Port 3000 bị chiếm | In ra `Could not start API on port 3000: listen EADDRINUSE` (đúng như README) |
