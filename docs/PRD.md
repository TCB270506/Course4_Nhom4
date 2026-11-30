# PRD – TeamTask  (v1)

> Product Requirements Document written for **humans and coding agents**. Keep it short, specific and testable.
> Commit it as `docs/PRD.md` and update it whenever scope changes.
> Nguồn: `docs/problem-statement.md` (M0). Nhóm cần rà lại phần "Open questions".

## 1. Goal
TeamTask giúp một nhóm đồ án 4–5 sinh viên thấy ngay **ai đang làm task nào, trạng thái ra sao và hạn chót khi nào**,
thay cho việc giao việc qua tin nhắn Zalo bị trôi.

Vấn đề cần giải quyết:
- Task giao trong chat bị trôi sau vài chục tin nhắn; không có trạng thái.
- Trưởng nhóm phải nhắn hỏi tiến độ từng người trước mỗi buổi báo cáo.
- Việc bị bỏ sót / làm trùng chỉ được phát hiện 1–2 ngày trước deadline.

Chỉ số thành công:

| Mục tiêu | Chỉ số đo |
|---|---|
| Nhìn thấy phân công tức thì | Từ trang chủ, một thành viên trả lời được "ai đang làm task X, trạng thái gì" trong ≤ 10 giây (đo bằng thử nghiệm với 3 người) |
| Mọi task có chủ và hạn | 100% task ở trạng thái khác "To do" có người phụ trách và hạn chót |
| Giảm hỏi tiến độ qua chat | Trưởng nhóm tự báo cáo số lần hỏi tiến độ/tuần giảm so với tuần trước khi dùng (baseline đo ở tuần 1) |

## 2. Users & roles
| Role | Description | What they can do |
|------|-------------|------------------|
| Team leader | Sinh viên năm 2 CNTT, 1 người/nhóm, điều phối đồ án 8–10 tuần | Tạo / sửa / xóa task, giao người phụ trách và hạn chót, xem tiến độ cả nhóm |
| Team member | 3–4 sinh viên còn lại, làm việc từ xa ngoài giờ học | Xem task, lọc task của mình, cập nhật trạng thái |

v1 **không có đăng nhập và không phân quyền**: mọi người trong nhóm dùng chung một bảng và thao tác được như nhau (xem Out of scope).

## 3. User stories & acceptance criteria
Use MoSCoW priority: **M**ust / **S**hould / **C**ould / **W**on't (this course).

### US-01 (Must) – Quản lý task
**As a** team member, **I want** to create, view, edit and delete tasks, **so that** the whole team always sees the correct list of work.

Acceptance criteria (Given / When / Then):
- AC1: **Given** I am on the Tasks page, **when** I submit a title "Viết PRD", **then** the new task appears at the top of the list with status "To do" and is still there after I reload the page.
- AC2: **Given** the title field is empty (or only spaces), **when** I click "Add", **then** I see "Title is required" and no request is sent to the API.
- AC3: **Given** the API receives `POST /api/tasks` with `{"title": ""}`, **when** it validates the body, **then** it responds `400` with `{ "error": "Title is required" }` and nothing is saved.
- AC4: **Given** a task exists, **when** I change its title and click "Save", **then** the list shows the new title and it is kept after reload.
- AC5: **Given** a task exists, **when** I click "Delete" and confirm, **then** it disappears from the list and `GET /api/tasks/:id` returns `404`.

### US-02 (Must) – Giao người phụ trách và hạn chót
**As a** team leader, **I want** to set an assignee and a due date for each task, **so that** everyone knows who owns what and by when.

Acceptance criteria (Given / When / Then):
- AC1: **Given** I create or edit a task, **when** I enter assignee "Lan" and due date 2026-12-15 and save, **then** the list row shows "Lan" and "15/12/2026".
- AC2: **Given** I enter a due date that is not a valid date, **when** I save, **then** I see "Due date is invalid" and the task is not saved.
- AC3: **Given** a task has no assignee, **when** it is shown in the list, **then** the assignee column shows "Chưa giao" (unassigned).

### US-03 (Must) – Cập nhật trạng thái
**As a** team member, **I want** to change a task's status between To do / In progress / Done, **so that** the leader sees progress without asking me in chat.

Acceptance criteria (Given / When / Then):
- AC1: **Given** a task is "To do", **when** I choose "In progress" in its status selector, **then** the row shows "In progress" and the value is kept after reload.
- AC2: **Given** the API receives a status other than `todo`, `in_progress`, `done`, **when** it validates the body, **then** it responds `400` with `{ "error": "..." }`.

### US-04 (Must) – Lọc theo người và trạng thái
**As a** team member, **I want** to filter the task list by assignee and by status, **so that** I can see my own work or what is still open in under 10 seconds.

Acceptance criteria (Given / When / Then):
- AC1: **Given** there are 3 tasks assigned to "Lan" and 2 to "Minh", **when** I select assignee "Lan", **then** exactly the 3 tasks of Lan are shown.
- AC2: **Given** I select status "Done", **when** the list refreshes, **then** only tasks with status "Done" are shown and the counter shows their number.
- AC3: **Given** filters are active, **when** I click "Clear filters", **then** all tasks are shown again.

### US-05 (Must) – Cảnh báo task trễ hạn
**As a** team leader, **I want** overdue tasks to be highlighted, **so that** missed work is noticed before the deadline, not 1–2 days before.

Acceptance criteria (Given / When / Then):
- AC1: **Given** a task has due date before today and status is not "Done", **when** I open the Tasks page, **then** the row is shown in red with the label "Quá hạn".
- AC2: **Given** a task is overdue and I set its status to "Done", **when** the list refreshes, **then** the "Quá hạn" label disappears.

### US-06 (Should) – Quản lý danh sách thành viên
**As a** team leader, **I want** to keep a list of team members, **so that** assignees are chosen from a dropdown instead of typed by hand.

Acceptance criteria (Given / When / Then):
- AC1: **Given** members "Lan" and "Minh" exist, **when** I open the assignee field, **then** I can pick only from these names.
- AC2: **Given** a member still has tasks, **when** I try to delete that member, **then** I see "Member still has tasks" and the member is kept.

### US-07 (Should) – Trang tổng quan tiến độ
**As a** team leader, **I want** a summary of task counts per member and per status, **so that** I can report progress without asking.

Acceptance criteria (Given / When / Then):
- AC1: **Given** Lan has 2 "Done" and 1 "In progress" task, **when** I open the summary, **then** Lan's row shows Done = 2, In progress = 1.

### US-08 (Should) – Mô tả chi tiết task
**As a** team member, **I want** to add a description (max 1000 characters) to a task, **so that** requirements are not lost in chat.

Acceptance criteria (Given / When / Then):
- AC1: **Given** I enter a 1001-character description, **when** I save, **then** I see "Description is too long" and nothing is saved.

### US-09 (Could) – Sắp xếp theo hạn chót
**As a** team member, **I want** to sort tasks by due date, **so that** the most urgent work is on top.

### US-10 (Could) – Xuất danh sách task ra CSV
**As a** team leader, **I want** to export the task list to CSV, **so that** I can attach it to weekly reports.

### Won't (this course)
- Đăng nhập / tài khoản người dùng (sớm nhất Session 7)
- Chat nội bộ, bình luận trên task
- Thông báo đẩy / email nhắc deadline
- Chấm điểm, tích hợp LMS
- Ứng dụng di động native

## 4. Data model (first version)
| Entity | Key fields | Relations |
|--------|-----------|-----------|
| Task | id, title, assignee (text, optional), dueDate (optional), status (`todo` / `in_progress` / `done`, default `todo`), createdAt, updatedAt | none in v1 (assignee is plain text) |
| Member (planned, US-06) | id, name, createdAt | 1–n Task (replaces the free-text assignee) |

Chưa có entity User vì v1 không có đăng nhập.

## 5. Main screens / flow
1. **Tasks page** (`/`, trang duy nhất hiện tại): form "Thêm task" (title, assignee, due date) ở trên; danh sách task bên dưới, mỗi dòng có Edit / Delete, sửa trực tiếp trên dòng (title, assignee, due date, status).
2. Bộ lọc theo assignee / status và nhãn "Quá hạn" nằm ngay trên Tasks page (US-04, US-05).
3. **Summary page** (US-07, Should): bảng số task theo thành viên × trạng thái.

## 6. Non-functional requirements (keep them measurable)
- NFR1: Trang danh sách hiển thị 50 task trong < 1 s trên localhost.
- NFR2: Ở chiều rộng 375 px, trang danh sách không có thanh cuộn ngang.
- NFR3: Mọi lỗi validation của API trả `400` với body `{ "error": "<message>" }`; không tìm thấy trả `404`.

## 7. Out of scope
- Login / user accounts và phân quyền trưởng nhóm – thành viên (sớm nhất Session 7)
- Nhiều nhóm / nhiều dự án trong cùng một hệ thống
- Chat, bình luận, đính kèm file
- Push notification, email nhắc việc
- Chấm điểm, tích hợp LMS
- Mobile app native (web vẫn phải dùng được trên điện thoại – xem NFR2)

## 8. Constraints
- Nhóm 4–5 người, ~7 tuần bán thời gian.
- Stack: React + Vite + TS, Express + TS, Prisma + SQLite (PostgreSQL ở Session 9), zod, npm workspaces.
- Chỉ dùng công cụ / dịch vụ miễn phí, không dùng API trả phí.

## 9. Open questions
- Nhóm có cần nhiều bảng task (mỗi đồ án một bảng) không, hay chỉ một bảng chung? (v1 giả định một bảng.)
- Số liệu khảo sát thật: bao nhiêu nhóm trong lớp từng trễ deadline? (chưa có – cần bổ sung vào problem statement.)
- Baseline "số lần hỏi tiến độ/tuần" đo bằng cách nào: trưởng nhóm tự đếm hay đếm tin nhắn Zalo?
- Có cần lịch sử thay đổi trạng thái (ai đổi, lúc nào) không?
