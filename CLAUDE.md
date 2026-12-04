# CLAUDE.md

> Claude Code reads this file automatically at the start of every session.
> Keep it **short (< 150 lines), concrete and true**. Update it whenever you notice the agent doing something wrong.

## Project
TeamTask – a small web app that shows who is doing which task, its status and due date,
for student project teams of 4–5 people (team leader + members). Full spec: `docs/PRD.md` (US-01..US-10).
Problem: `docs/problem-statement.md`. Implemented so far: US-01 (CRUD for Task).

## Tech stack
- Frontend: React 19 + Vite + TypeScript (`/client`, one page, no router yet)
- Backend: Node.js + Express 5 + TypeScript (`/server`, run with tsx in dev)
- Database: Prisma 6 ORM, SQLite locally (`server/prisma/schema.prisma`, file `server/prisma/dev.db`). PostgreSQL in Session 9.
- Validation: zod (server side, in `server/src/schemas/`)
- Monorepo: npm workspaces (`client`, `server`); `concurrently` runs both in `npm run dev`
- Node >= 20.12 (server loads `server/.env` with `process.loadEnvFile`, no dotenv)
- Tests: Vitest (server: + Supertest; client: + Testing Library/jsdom), Playwright for E2E; CI in `.github/workflows/ci.yml`

## Commands
Run from the repo root. First time: copy `server/.env.example` to `server/.env`.
```bash
npm install                                # install all workspaces
npm run dev                                # start client (5173) + server (3000)
npm run dev -w server                      # server only
npm run dev -w client                      # client only
npm run db:migrate -- --name <change>      # = prisma migrate dev in server/
npm run db:studio                          # open Prisma Studio
npm run typecheck                          # tsc for server + client
npm run build                              # build server + client
npm test                                   # unit + API tests (server + client, Vitest)
npx vitest run server/tests/tasks.test.ts  # one test file
npm run test:e2e                           # Playwright E2E (starts the app itself on e2e.db)
npx playwright test --ui                   # E2E with UI
```

## Testing rules
- Never change or delete tests to make them pass without asking. If a test looks wrong, stop and explain.
- Never hard-code values from test data in application code; no `NODE_ENV === "test"` branches.
- Server tests use `server/prisma/test.db` (set in `server/vitest.config.ts`), E2E uses `e2e.db`; never the dev DB.
- Put the AC id in the test name (`"AC2: ..."`); check both the response and the DB side effect.
- Server tests: `server/tests/*.test.ts` (import `app` from `../src/app.js`). Client: `client/src/**/*.test.tsx`. E2E: `e2e/*.spec.ts` with role/label locators, no CSS selectors.

## Project structure
- `client/src/pages/` – one file per page (`TasksPage.tsx`)
- `client/src/api/` – fetch helpers + types that call `/api/*`
- `client/vite.config.ts` – proxies `/api` -> `http://localhost:3000`
- `server/src/index.ts` – loads `.env`, starts the server
- `server/src/app.ts` – express app, routers, error handler
- `server/src/routes/` – one router per resource (`tasks.ts`)
- `server/src/schemas/` – zod schemas (`task.ts`)
- `server/src/db.ts` – shared PrismaClient
- `server/prisma/migrations/` – committed migration history
- `docs/` – problem statement, PRD, test results
- `Templates/` – course templates; `.github/pull_request_template.md` – PR template

## Conventions
- TypeScript strict mode; no `any` unless explained in a comment.
- REST under `/api/<entities>` (plural, lowercase): `/api/tasks`, `/api/tasks/:id`.
- Responses: list/get/put 200, post 201, delete 204.
- Validate every request body and `:id` with zod (schemas in `server/src/schemas/`) before touching the DB.
- Return errors as `{ "error": "<message>" }` with a correct HTTP status: 400 validation (first zod issue), 404 `{ "error": "Task not found" }`.
- `Task.status` is a string limited by zod to `"todo" | "in_progress" | "done"` (SQLite has no enums).
- Dates: `dueDate` is sent as `"YYYY-MM-DD"` and stored as UTC midnight.
- Server imports use the `.js` extension (NodeNext ESM), e.g. `import { prisma } from "../db.js"`.
- Client calls relative `/api/*` URLs only; never hard-code `http://localhost:3000` in `client/src`.
- Files: React components PascalCase.tsx, everything else camelCase.ts.

## Workflow rules for the agent
- For any change bigger than one file: **propose a plan and the list of files first** and wait for approval.
- Write or update tests with every feature; run `npm test` before saying you are done.
- Never commit directly to `main`; work on a feature branch and open a PR. Never run `git push --force`.
- Never read, print, create or commit `.env` files or secrets. Use `.env.example` for new variables.
- Do not add npm dependencies without asking first and explaining why.
- After changing `schema.prisma`, stop `npm run dev` first (Windows locks the Prisma engine -> EPERM),
  then run `npm run db:migrate -- --name <change>` and commit the migration.
- Only implement what is asked. List suggestions separately.
- Plan → Build → Verify (Lab 03): save the approved plan in `docs/notes/us-XX.md`, implement **one plan step at a time**,
  stop after each step and say how to verify it; tick the step in the notes file. One story = one branch = one PR.
- Before planning a story, check what already exists on `main` (fields, routes, UI) and list only the gap.
- Stage with `git add -A` (not `git commit -am`) so new files are included; check `git status` after committing.
- `<input type="date">` gives `value === ""` for an impossible date (e.g. 31/02): check `validity.badInput`
  before treating `""` as "no due date".
- Row-level updates send only the changed field (e.g. `PUT { status }`), never the whole task.
- If something is unclear in the PRD, ask instead of guessing.
- Keep this file up to date when commands or stack change.

## UI rules (added in Session 6)
- Styling: Tailwind CSS v4 (`@tailwindcss/vite`, `@import "tailwindcss"` in `client/src/index.css`, no tailwind.config.js).
- Use only the tokens in `client/src/styles/tokens.css` for colours and font sizes
  (`bg-primary`, `text-gray-500`, `text-small`, or `var(--…)` in CSS). Tailwind's default palette and sizes are
  switched off there, so `bg-slate-100` / `text-sm` do not exist. Spacing: Tailwind's 0.25rem scale (`p-4`, `gap-3`).
  No hex codes and no arbitrary values like `text-[#123456]` in components.
- UI structure: `pages/TasksPage.tsx` holds state and calls `client/src/api/`; `components/generated/` (from v0) only render.
- Every input has a visible `<label>`. Buttons have text or `aria-label`. Use `<button>`, never `<div onClick>`.
- Never remove the focus outline (`outline-none`) without a visible replacement.
- Every list page handles loading, error and empty states.
- Keep the labels used by E2E/component tests ("Title", "Add", "Edit", "Delete", "Save", "Cancel", "Clear filters",
  "Filter by assignee", "Filter by status", heading "Tasks (n)"); fix the UI, not the locator, if one goes missing.
- Generated UI code: no Next.js (`"use client"`, `next/link`, `next/image`), no shadcn/ui, no new UI libraries without asking.

## Security rules (added in Session 7)
- …
