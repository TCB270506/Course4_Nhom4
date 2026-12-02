# Weak test hunt (Lab 04, Part C)

**Weak test:** `server/tests/tasks.test.ts` – "AC5: DELETE removes the task" only checked `expect(res.status).toBe(204)`.

**Why weak:** the status code says nothing about the database. A route that answers 204 without deleting anything
would still pass, but US-01 AC5 says the task must disappear and `GET /api/tasks/:id` must return `404`.

**Proof (before the fix):** commented out `await prisma.task.delete(...)` in `server/src/routes/tasks.ts`
-> `npx vitest run server/tests/tasks.test.ts -t AC5` -> `1 passed`. The bug was not caught.

**Fix:** after the DELETE the test now
- calls `GET /api/tasks/:id` and expects `404` (the AC text),
- checks `prisma.task.count()` is `1` and that a second task still exists (only the right row is deleted).

**Proof (after the fix):** same mutation -> `AssertionError: expected 200 to be 404` -> `1 failed`.
Code restored with `git checkout -- server/src/routes/tasks.ts` -> `1 passed`.

Commits: `chore: set up ...` (weak version) -> `test: strengthen US-01 AC5 delete test` (fix).
