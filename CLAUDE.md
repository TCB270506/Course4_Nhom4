# CLAUDE.md

## Project
TeamTask: a small web app that shows who is doing which task, its status and due date,
for student project teams of 4–5 people (team leader + members).
Spec: docs/PRD.md (user stories US-01..US-10). Problem: docs/problem-statement.md.
Implemented so far: US-01 (CRUD for Task).

## Stack
- client/: React 19 + Vite + TypeScript (one page, no router yet)
- server/: Node.js + Express 5 + TypeScript, run with tsx in dev
- DB: Prisma 6 ORM + SQLite (file: server/prisma/dev.db). PostgreSQL in Session 9.
- Validation: zod (server side, in server/src/schemas/)
- Monorepo: npm workspaces ("client", "server"); `concurrently` runs both in `npm run dev`
- Node >= 20.12 (server loads server/.env with process.loadEnvFile, no dotenv)

## Commands (run from repo root)
- Install:        npm install
- Env setup:      copy server/.env.example to server/.env
- DB migrate:     npm run db:migrate -- --name <change>   # = prisma migrate dev in server/
- DB viewer:      npm run db:studio
- Dev (both):     npm run dev        # client http://localhost:5173, API http://localhost:3000
- Dev server:     npm run dev -w server
- Dev client:     npm run dev -w client
- Type check:     npm run typecheck
- Build:          npm run build
- Lint:           not set up yet
- Test:           not set up yet (Session 4)

## Folder structure
```
client/src/pages/          one file per page (TasksPage.tsx)
client/src/api/            fetch helpers + types that call /api/*
client/vite.config.ts      proxies /api -> http://localhost:3000
server/src/index.ts        loads .env, starts the server
server/src/app.ts          express app, routers, error handler
server/src/routes/         one router per entity (tasks.ts)
server/src/schemas/        zod schemas (task.ts)
server/src/db.ts           shared PrismaClient
server/prisma/schema.prisma
server/prisma/migrations/  committed migration history
docs/                      problem statement, PRD and other specs
```

## Conventions
- REST under /api/<entities> (plural, lowercase): /api/tasks, /api/tasks/:id.
- Responses: list/get/put 200, post 201, delete 204.
- Validation errors: HTTP 400 with { "error": "<message>" } (first zod issue). Not found: 404 { "error": "Task not found" }.
- Validate every request body and :id with zod in server/src/schemas/ before touching the DB.
- Task.status is a string limited by zod to "todo" | "in_progress" | "done" (SQLite has no enums).
- Dates: dueDate is sent as "YYYY-MM-DD" and stored as UTC midnight.
- TypeScript strict mode. No `any` unless commented why.
- Server imports use the `.js` extension (NodeNext ESM), e.g. `import { prisma } from "../db.js"`.
- Client calls relative /api/* URLs only; never hard-code http://localhost:3000 in client/src.
- Files: React components PascalCase.tsx, everything else camelCase.ts.

## Workflow rules
- Always show a plan and the list of files before writing code. Wait for approval.
- Never commit to main. Work on a feature branch and open a PR.
- Never read, create or edit .env. Use .env.example for new variables.
- Do not add npm dependencies without asking first and explaining why.
- After changing schema.prisma, stop `npm run dev` first (Windows locks the Prisma engine -> EPERM),
  then run `npm run db:migrate -- --name <change>` and commit the migration.
- Only implement what is asked. List suggestions separately.
- Keep this file up to date when commands or stack change.
