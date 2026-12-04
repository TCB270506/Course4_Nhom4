# TeamTask

TeamTask cho nhóm đồ án 4–5 sinh viên thấy ngay **ai đang làm task nào, trạng thái gì, hạn khi nào**.
Spec: [docs/PRD.md](docs/PRD.md) · Luật cho agent: [CLAUDE.md](CLAUDE.md)

Hiện có: US-01 – tạo / xem / sửa / xóa task (React + Vite ở `client/`, Express + Prisma + SQLite ở `server/`).

## 1. Yêu cầu
- **Node.js 20.12 trở lên** (đã thử với Node 24). Kiểm tra: `node -v`
- npm 10+ (đi kèm Node). Kiểm tra: `npm -v`
- Git

## 2. Cài đặt (chạy ở thư mục gốc repo)

```bash
git clone <url-repo> teamtask
cd teamtask
npm install
```

> npm 11 chặn install script của package lạ. Các script cần thiết (prisma, @prisma/client,
> @prisma/engines, esbuild) đã được cho phép sẵn trong mục `allowScripts` của `package.json`,
> nên bạn không cần làm gì thêm. Nếu vẫn thấy cảnh báo `allow-scripts` và bước 4 báo lỗi
> thiếu Prisma engine, chạy: `npm approve-scripts prisma @prisma/client @prisma/engines esbuild`
> rồi `npm install` lại.

## 3. Biến môi trường

Copy file mẫu thành `server/.env` (file này **không** được commit):

- Git Bash / macOS / Linux: `cp server/.env.example server/.env`
- PowerShell: `Copy-Item server/.env.example server/.env`

| Biến | Mặc định | Ý nghĩa |
|---|---|---|
| `PORT` | `3000` | Cổng của API |
| `DATABASE_URL` | `file:./dev.db` | File SQLite, nằm ở `server/prisma/dev.db` |

## 4. Tạo database

```bash
npm run db:migrate
```

Lệnh này tạo `server/prisma/dev.db`, áp dụng các migration trong `server/prisma/migrations/`
và sinh Prisma Client. Nếu được hỏi tên migration thì nghĩa là schema đã thay đổi – xem mục 7.

## 5. Chạy dev

```bash
npm run dev
```

Chạy cả hai cùng lúc:

| | URL |
|---|---|
| Web (mở cái này) | http://localhost:5173 |
| API | http://localhost:3000/api/tasks |
| Health check | http://localhost:3000/api/health |

Dừng bằng `Ctrl + C`. Chạy riêng từng phần: `npm run dev -w server` hoặc `npm run dev -w client`.

## 6. Thử API

Trong Git Bash / macOS / Linux:

```bash
curl http://localhost:3000/api/tasks
curl -X POST http://localhost:3000/api/tasks -H "Content-Type: application/json" -d '{"title":"Viet PRD","assignee":"Lan","dueDate":"2026-12-15"}'
curl -X POST http://localhost:3000/api/tasks -H "Content-Type: application/json" -d '{"title":""}'          # 400
curl -X PUT http://localhost:3000/api/tasks/1 -H "Content-Type: application/json" -d '{"status":"in_progress"}'
curl -X DELETE http://localhost:3000/api/tasks/1                                                             # 204
curl -i http://localhost:3000/api/tasks/1                                                                    # 404
```

| Method | URL | Body | Kết quả |
|---|---|---|---|
| GET | `/api/tasks` | – | 200, danh sách (mới nhất trước) |
| GET | `/api/tasks/:id` | – | 200 / 404 |
| POST | `/api/tasks` | `{ title, assignee?, dueDate?: "YYYY-MM-DD", status? }` | 201 / 400 |
| PUT | `/api/tasks/:id` | bất kỳ trường nào ở trên | 200 / 400 / 404 |
| DELETE | `/api/tasks/:id` | – | 204 / 404 |

`status` là một trong `todo`, `in_progress`, `done`. Lỗi luôn có dạng `{ "error": "<message>" }`.

Xem dữ liệu trong DB: `npm run db:studio` (mở giao diện ở http://localhost:5555).

## 7. Lệnh khác

| Việc | Lệnh |
|---|---|
| Kiểm tra kiểu TypeScript | `npm run typecheck` |
| Build production | `npm run build` |
| Migration sau khi sửa `schema.prisma` | `npm run db:migrate -- --name <ten-thay-doi>` |
| Test (unit + API) | `npm test` (dùng `server/prisma/test.db`, không đụng `dev.db`) |
| Test E2E | `npm run test:e2e` (lần đầu: `npx playwright install chromium`) |

## 8. Xử lý sự cố

**Port đã bị chiếm (`EADDRINUSE` / "Could not start API on port 3000" / Vite tự nhảy sang 5174)**
Có thể một lần `npm run dev` trước vẫn đang chạy. Tắt nó đi (Ctrl + C trong terminal đó) hoặc tìm và tắt tiến trình:

- Windows (PowerShell): `Get-NetTCPConnection -LocalPort 3000 | Select-Object OwningProcess` rồi `Stop-Process -Id <PID>`
- macOS / Linux: `lsof -i :3000` rồi `kill <PID>`

Hoặc đổi `PORT` trong `server/.env`. Nếu đổi `PORT`, sửa cả target proxy trong `client/vite.config.ts` cho khớp.

**`Cannot find module '.prisma/client'` hoặc `@prisma/client did not initialize yet`**
Chạy `npm run db:migrate` (hoặc `npm run db:generate -w server`).

**`EPERM: operation not permitted, rename ... query_engine-windows.dll.node` (Windows)**
`npm run dev` vẫn đang chạy và khóa file engine của Prisma. Dừng `npm run dev` (Ctrl + C)
rồi chạy lại `npm run db:migrate` / `npm run db:generate -w server`.

**`Environment variable not found: DATABASE_URL`**
Bạn chưa tạo `server/.env` – xem mục 3.

**Trang web báo "Không tải được danh sách"**
API chưa chạy hoặc đã tắt. Kiểm tra http://localhost:3000/api/health trả về `{"ok":true}`.

**Muốn làm lại DB từ đầu**
`npx prisma migrate reset` trong thư mục `server/` (xóa toàn bộ dữ liệu local).

## 9. Cấu trúc thư mục

```
client/            React + Vite (trang TasksPage, fetch helpers trong src/api/)
server/            Express API, zod schemas, Prisma schema + migrations
docs/              problem statement, PRD, kết quả test
CLAUDE.md          ngữ cảnh và luật cho Claude Code
```

## Team & roles (from Session 6)

Mỗi người nhận một vai **khác** vai cũ. Bàn giao: [docs/handover.md](docs/handover.md).

| Member | Role (S1–S5) | Role (S6–S10) |
|---|---|---|
| _<họ tên>_ | Product/Spec owner | _<vai mới>_ |
| _<họ tên>_ | Tech lead | _<vai mới>_ |
| _<họ tên>_ | QA/Test lead | _<vai mới>_ |
| _<họ tên>_ | Security & DevOps lead | _<vai mới>_ |
| _<họ tên>_ | Reviewer | _<vai mới>_ |
