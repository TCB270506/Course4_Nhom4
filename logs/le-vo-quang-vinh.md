# AI Engineering Log – Lê Võ Quang Vinh (Nhóm 4)

### 2026-12-02 – Review US-02 (PR #2) và US-03 (PR #3)
- **Goal:** Review hai PR của bạn cùng nhóm trước khi merge: đọc từng dòng diff, đối chiếu với acceptance criteria trong `docs/PRD.md`.
- **Key prompt(s):** "Review PR #2 và #3 theo diff-reading checklist của Lab 03; chỉ ra câu hỏi và góp ý cụ thể theo dòng." <!-- sửa lại cho đúng prompt bạn đã dùng -->
- **What the agent did:** Đọc diff hai nhánh `feat/us-02-assignee-due-date` và `feat/us-03-inline-status`, kiểm tra hai nhánh merge không conflict, đề xuất comment cho từng PR.
- **What I checked:** Đọc toàn bộ thay đổi trong `TasksPage.tsx` và `index.css`; xác nhận `updateTask` nhận body một phần (`TaskInput` toàn field optional) nên PR #3 chỉ gửi `status` là đúng; đối chiếu các file test-results với AC1–AC3 (US-02) và AC1–AC2 (US-03). <!-- thêm: bạn có tự chạy app để thử lại không? -->
- **What was wrong / what I changed:** File test-results còn placeholder "Người test"; PR #2 chỉ test trên Chromium nên chưa chắc `validity.badInput` chạy giống trên Firefox; PR #3 không xử lý riêng trường hợp 404 (task đã bị xóa). <!-- ghi comment nào bạn giữ, bỏ hoặc sửa so với gợi ý của agent -->
- **What I learned:** Agent đọc diff nhanh, nhưng mình vẫn phải tự quyết comment nào thật sự quan trọng và tự kiểm chứng những gì nó khẳng định (vd. hai nhánh không conflict).
