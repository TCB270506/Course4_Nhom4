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
- Tests: Vitest (+ Supertest for the API, Testing Library + jsdom for React), Playwright for E2E in `/e2e`. CI: `.github/workflows/ci.yml`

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
npm test                                   # unit + API tests (server + client)
npx vitest run server/tests/tasks.test.ts  # one test file
npm run test:e2e                           # Playwright E2E, starts both dev servers itself
npx playwright test --ui                   # E2E with UI
# npm run lint: not set up yet
```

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
- `server/tests/` – API tests (Supertest); `server/tests/unit/` – unit tests (zod schemas)
- `client/src/**/*.test.tsx` – React component tests; `e2e/` – Playwright tests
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
- Write or update tests with every feature; run `npm test` (and `npm run test:e2e` for UI changes) before saying you are done.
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

## Testing rules
- Never change or delete tests to make them pass without asking. If a test looks wrong, stop and explain.
- Never hard-code values from test data in application code; no `NODE_ENV === "test"` branches.
- Tests use `server/.env.test` (`test.db`), never the dev database. Server test files run one after another.
- Each AC in the PRD gets at least one test named `"ACn: ..."`; check side effects (DB count / GET again), not only the status.
- New user-facing inputs need a `<label>` or `aria-label` so tests can use `getByLabel` / `getByRole`.

## Security rules (added in Session 7)
- …
