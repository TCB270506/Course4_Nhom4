# Lab 06 – Part A: UI options for the Tasks screen

Main screen = **Tasks page** (the only page; every story US-01..US-05 happens here).
Generator: **v0 (v0.app)**, free plan. Paste the base prompt + ONE layout line per option.

## Base prompt (same for both options)

```
Design the "Tasks" screen for TeamTask, a web app for student project teams of 4–5 people
(1 team leader + members) who today assign work in Zalo chat and lose track of it.
Users need to, in this order of importance:
1. see at a glance who is doing which task, its status and its due date (answer "who does task X, what status?" in under 10 seconds),
2. add a task (title required, optional assignee and due date),
3. change a task's status (To do / In progress / Done) directly on the row,
4. filter the list by assignee and by status, and clear the filters,
5. edit and delete a task (delete asks for confirmation),
6. see overdue tasks (due date before today and not Done) highlighted in red with the label "Quá hạn".
Data per task: title, assignee (or "Chưa giao"), due date (dd/mm/yyyy or "—"), status.
Sample data (Vietnamese, keep the long titles):
- "Viết tài liệu PRD và user story cho toàn bộ hệ thống" – Nguyễn Thị Lan – 05/12/2026 – In progress
- "Thiết kế database" – Trần Minh – 28/11/2026 – To do   (overdue)
- "Dựng khung client React + Vite" – Lê Hoa – 03/12/2026 – Done
- "Viết test E2E cho luồng tạo task" – Phạm Đức – 10/12/2026 – To do
- "Chuẩn bị slide demo MVP" – (no assignee) – (no due date) – To do
Required labels (keep exactly, our E2E tests use them): input "Title", buttons "Add", "Edit", "Delete",
"Save", "Cancel", "Clear filters", selects "Filter by assignee", "Filter by status", heading "Tasks (n)".
Every input has a visible <label>. Icon-only buttons need text or aria-label. Use <button>, not <div onClick>.
Include loading, error ("Không tải được danh sách") and empty ("Chưa có task nào.") states.
Style: clean, friendly, mobile-first (375 px), lots of white space, one accent colour (teal), status as coloured badges.
Use React + TypeScript + Tailwind CSS v4. Plain React (NOT Next.js: no "use client", no next/link, no next/image).
Components only, no backend; put mock data in a separate file mockTasks.ts. Avoid shadcn/ui and extra libraries.
```

## Option A – compact list (append)
```
Layout: a compact list/table, one task per row (title, assignee, due date, status select, actions),
filters in a bar on top, the "Add task" form inline above the list, "Add" as the primary button.
```

## Option B – board by status (append)
```
Layout: three columns (To do / In progress / Done) like a kanban board on desktop that stack into
tabs or sections on mobile; each task is a card with assignee avatar initials and the due date as a badge;
filters on top; "Add" opens a small form at the top of the "To do" column.
```

## Generated (2026-12-04, v0 "v0 Max", free plan)
| | Option A – compact list | Option B – board by status |
|---|---|---|
| Generation time | 6 min 23 s | 4 min 44 s |
| Files | 14 (`TasksScreen`, `TaskRow`, `AddTaskForm`, `FilterBar`, `StatusSelect`, `ConfirmDeleteDialog`, `TaskListStates`, `Icons`, `mockTasks`, utils/types) | not downloaded (not chosen); per v0: `TasksScreen`, components/, `mockTasks`, `types`, `utils`, `index.css` |
| Desktop | ![A desktop](option-a.jpg) | ![B desktop](option-b.jpg) |
| 375 px | ![A mobile](option-a-mobile.jpg) | ![B mobile](option-b-mobile.jpg) |

## Vote (1–3 per criterion)
> First pass scored by the agent from the screenshots + generated code; each member should confirm or change it.

| Criterion (from PRD) | Option A | Option B | Why |
|---|---|---|---|
| Main flow (add → assign → change status) with the fewest actions | 3 | 2 | A: form always visible, 1 click "Add"; B: "Add" opens the form first (2 clicks) |
| Who / status / due date visible at once (PRD goal ≤ 10 s) | 3 | 2 | A: all 5 tasks in one table with columns; B: tasks split over 3 columns, To do column needs scrolling |
| Works on a 375 px phone | 2 | 3 | both stack into cards; A pushes the list below the add form, B keeps the list higher |
| Easy to merge (few new parts, keeps E2E labels and newest-first order) | 3 | 1 | B has two "Add" buttons and two "Delete" buttons (E2E `getByRole("button", { name: "Add" })` becomes ambiguous) and groups by status, which breaks the "newest task is the first list item" check (US-01 AC1) |
| **Total** | **11** | **8** | |

**Choice: Option A** (compact list), keeping the overdue counter idea that both options have.
**Reason (for the PR):** fewest clicks to add and update a task and every task's owner/status/due date visible in one view, while keeping our E2E labels and newest-first list order.
