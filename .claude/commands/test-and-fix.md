---
description: Run the Vitest suite (+ typecheck), fix failures in SOURCE code only (never tests), repeat up to 3 times
argument-hint: [optional test file or pattern, e.g. server/tests/tasks.test.ts]
allowed-tools: Bash(npm test) Bash(npm test *) Bash(npx vitest run *) Bash(npm run typecheck) Bash(git diff *) Bash(git status *) PowerShell(npm test) PowerShell(npm test *) PowerShell(npx vitest run *) PowerShell(npm run typecheck) PowerShell(git diff *) PowerShell(git status *) Read Grep Glob Edit
---
Goal: make the unit + API tests green by fixing the application code, never the tests.

Read CLAUDE.md first (Testing rules + Conventions).
Run every command on its own: no `;`, `&&`, `|` or redirects (chained commands are not pre-approved and will be blocked).

1. Run `npm test -- $ARGUMENTS` (with no argument this runs the whole server + client Vitest suite).
   If all tests pass, also run `npm run typecheck`. If both are green, reply with ONE line
   (`✅ N tests passed, typecheck OK`) and stop.

2. If something fails:
   a. List each failure in one line: `test name -> reason` (use the AC id in the test name if there is one).
   b. Find the cause in the SOURCE code and fix it with the smallest change:
      `server/src/**`, `client/src/**` (but not test files), `server/prisma/schema.prisma` only if I approve.
   c. NEVER edit or delete these protected paths:
      - `server/tests/**`
      - `client/src/**/*.test.ts`, `client/src/**/*.test.tsx`, `client/src/test/**`
      - `e2e/**`, `vitest.config.mts`, `server/vitest.config.ts`, `client/vitest.config.*`, `playwright.config.ts`
      If you believe a test itself is wrong, STOP and explain why instead of changing it.
   d. Never hard-code test data (names, ids, dates) in app code and never add `NODE_ENV === "test"` / `VITEST` branches.
   e. Do not add npm dependencies and do not run any command that is not pre-approved without asking.

3. Run the same test command again. Repeat step 2–3 at most 3 times in total, then stop even if still red.

4. Run `git diff --stat` and `git diff --stat -- server/tests e2e "client/src/**/*.test.*"`.
   The second command must print nothing; if it does, say so loudly.

Finish with:
- a table `| Test | Cause | Fix (file:line) |`
- the list of files you changed
- anything you could not fix and why
- final result line: `npm test: X passed / Y failed · typecheck: OK/FAIL · attempts: n/3`
