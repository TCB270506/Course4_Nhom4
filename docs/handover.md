# Role handover (Session 6)

Người giữ vai cũ viết 3–5 dòng cho người nhận vai mới: tài khoản, lệnh hay dùng, việc đang dở.

## Product/Spec owner: _<người cũ>_ → _<người mới>_
- Tài liệu: `docs/PRD.md` (US-01..US-10), `docs/problem-statement.md`, `docs/ui/design-prompts.md`.
- Việc đang dở: tạo issue `mvp-feedback` từ góp ý MVP checkpoint; cập nhật PRD nếu đổi scope.
- _<thêm>_

## Tech lead: _<người cũ>_ → _<người mới>_
- Lệnh: `npm run dev`, `npm run typecheck`, `npm run db:migrate -- --name <change>`.
- Thứ tự merge PR đang mở: `chore/test-setup` → `feat/us-04-filter` → `chore/lab05-automations` → `feat/ui-tasks`.
- _<thêm>_

## QA/Test lead: _<người cũ>_ → _<người mới>_
- Lệnh: `npm test`, `npm run test:e2e`, `npx playwright test --ui`; báo cáo: `docs/lab04-testing.md`.
- Công cụ Lab 05: `/test-and-fix`, `@agent-code-reviewer` (xem `docs/automations.md`).
- _<thêm>_

## Security & DevOps lead: _<người cũ>_ → _<người mới>_
- CI: `.github/workflows/ci.yml` (job `test`); việc còn lại: bật branch protection cho `main` (require `test`).
- Không commit `.env`; MCP cấu hình trong `.mcp.json` (Playwright, không có khóa).
- _<thêm>_

## Reviewer: _<người cũ>_ → _<người mới>_
- Checklist review: `.github/pull_request_template.md`; quy tắc UI mới trong `CLAUDE.md` → "UI rules".
- _<thêm>_
