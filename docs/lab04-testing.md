# Lab 04 – Testing with AI (team report)

Branches: `chore/test-setup` (Part A + C + D) → `feat/us-04-filter` (Part B, built on top of it).
Merge order: `chore/test-setup` first, then merge `main` into `feat/us-04-filter` and merge that PR.

## Part A – Test setup
| What | Where |
|---|---|
| `npm test` = Vitest, 2 projects: `server` (node) and `client` (jsdom) | `vitest.config.mts`, `server/vitest.config.ts`, `client/vitest.config.ts` |
| `npm run test:e2e` = Playwright, starts client + API itself | `playwright.config.ts` (`webServer`) |
| `app` exported without `listen` (already true since US-01) | `server/src/app.ts`, `server/src/index.ts` |
| Server tests use `server/prisma/test.db`, E2E uses `e2e.db` – never `dev.db` | `DATABASE_URL` set in `server/vitest.config.ts` / `playwright.config.ts` |
| Test DB recreated once per run (delete file + `prisma migrate deploy`), rows deleted in `beforeEach` | `server/scripts/reset-test-db.mjs`, `server/tests/globalSetup.ts`, `server/tests/setup.ts` |
| Server test files run one after another | `fileParallelism: false` |

Packages added (only those listed in the lab): `vitest`, `@playwright/test` (root), `supertest`, `@types/supertest`
(server), `@testing-library/react`, `@testing-library/jest-dom`, `jsdom` (client).

Notes:
- We do not use `prisma migrate reset`: the reset script deletes only `test.db` / `e2e.db` (it refuses any other
  `DATABASE_URL`) and re-applies the migrations. `setup.ts` also throws if a test runs with another DB.
- Checked: a marker row in `dev.db` was still there after `npm test` and `npm run test:e2e`.
- No `.env.test` file: the test `DATABASE_URL` lives in the Vitest/Playwright config (not a secret, nothing to commit).

## Part B – US-04 test-first
Story chosen: **US-04 (Must) – filter by assignee and status** (US-01..US-03 were built in Lab 01–03).
Details and AC → test mapping: [`docs/notes/us-04.md`](notes/us-04.md).

| Commit | Result |
|---|---|
| `test: US-04 acceptance tests (failing)` | `npm test`: 2 files failed, **4 failed** / 20 passed (`filterTasks.ts` missing, no filter controls) |
| `feat: US-04 filter tasks by assignee and status (tests green)` | `npm test`: **29 passed**; E2E 1 passed |

Anti-cheating checks: no test file changed after the red commit; no test values (`Lan`, `Minh`, `Hoa`, …) or
`NODE_ENV` checks in app code; breaking the status condition turned 4 tests red.

## Part C – Test suite
| Group | File | Tests |
|---|---|---|
| API – US-01/02/03 | `server/tests/tasks.test.ts` | 13 |
| Unit – server (zod) | `server/tests/unit/taskSchema.test.ts` | 5 |
| Unit/component – client US-01/02 | `client/src/pages/TasksPage.test.tsx` | 2 |
| Unit – client US-04 | `client/src/lib/filterTasks.test.ts` | 5 |
| Component – client US-04 | `client/src/pages/TasksPage.filter.test.tsx` | 4 |
| **Total `npm test`** | | **29** |
| E2E | `e2e/tasks.spec.ts` (create → top of list → reload → delete) | 1 |

Every API test checks the status code, the body **and** the DB (`prisma.task.count()` / `findUnique`).
Only `fetch` is mocked in client tests; the page and the API helpers run for real.

### Weak test found and fixed
- **Weak test:** the first E2E version only checked `await expect(row).toBeVisible()` after "Add",
  while it claimed to cover US-01 AC1 ("the new task appears **at the top** of the list").
- **Why weak:** with only one task in a fresh `e2e.db`, a task appended at the bottom is also "visible".
  Mutation `setTasks((prev) => [created, ...prev])` → `[...prev, created]` in `TasksPage.tsx`:
  the old E2E and all client tests stayed **green**.
- **Fix:** the E2E creates two tasks and asserts `getByRole("listitem").first()` contains the newest title,
  before and after reload (also checks status "To do", and that only the chosen task is deleted).
- **Proof:** same mutation → fixed E2E **red** (`Received: "E2E older …"`); mutation reverted → green.

Other mutations tried (all caught): removing `.trim()` from the title schema (2 red),
`prisma.task.delete({ where })` → `deleteMany()` (AC5 test red).

## Part D – CI
`.github/workflows/ci.yml`, job **`test`**, on every `pull_request` and on `push` to `main`:
`npm ci` → `prisma generate` → `prisma migrate deploy` → lint (if present) → `typecheck` → `npm test`
→ `playwright install --with-deps chromium` → `npm run test:e2e` → upload `playwright-report/` on failure.
Actions use the latest majors (`checkout@v7`, `setup-node@v7`, `upload-artifact@v7`).

**To do on GitHub (repo admin):** after the first run, Settings → Branches/Rules → rule for `main` →
*Require status checks to pass* → add `test`; also tick *Require branches to be up to date*.

## PR descriptions (copy into GitHub)

### PR 1 – `chore/test-setup`
> **What & why:** Lab 04 Part A/C/D – Vitest + Supertest + Testing Library + Playwright, 20 tests for US-01..03,
> 1 E2E, CI workflow. **Tested:** `npm test` 20 passed, `npm run test:e2e` 1 passed, `dev.db` untouched.
> **Weak test fixed:** see "Weak test found and fixed" in `docs/lab04-testing.md`.

### PR 2 – `feat/us-04-filter`
> **What & why:** US-04 filter by assignee/status, built test-first. **Evidence:** the Commits tab shows
> `test: US-04 acceptance tests (failing)` before `feat: US-04 … (tests green)`. Use *Create a merge commit*
> (not squash) to keep that order on `main`. **Tested:** 29 passed + E2E; no test file changed by the code commit.

## Exit ticket (practice)
Function bug → unit · wrong status code / validation / DB data → API · only visible when parts are joined in the browser → E2E.
