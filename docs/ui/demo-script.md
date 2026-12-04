# MVP demo script (Lab 06, about 3 minutes)

Before the demo, run `npm run dev` and open http://localhost:5173 (Chrome, 100 % zoom, DevTools closed).

1. **Problem (20 s):** "In student teams, nobody knows who is doing what or when it's due." Point to `docs/problem-statement.md`.
2. **Create (30 s):** Add "Chuẩn bị slide demo", assignee "Lan", a due date next week, then press Add. The task appears at the top and the heading count goes up.
3. **Status (20 s):** Change the row's status to "In progress". Reload the page: the change is still there because it is saved through the real API.
4. **Overdue (20 s):** Show a task with a past due date. It has the red "Quá hạn" badge and the header shows the "· N quá hạn" counter.
5. **Filter (20 s):** Filter by assignee, then by status, then click "Clear filters".
6. **Edit/Delete (30 s):** Edit the title and Save, then Delete and confirm.
7. **Mobile + keyboard (30 s):** In DevTools, switch to 375 px. Show that there is no horizontal scroll, then Tab through the form.
8. **Quality (10 s):** Lighthouse Accessibility 100, unit tests and E2E green in CI.

## Checklist before the demo
- [ ] `git pull` on the demo machine, `npm install`, `server/.env` exists
- [ ] Seed 4–5 realistic tasks, including 1 overdue and 1 without an assignee
- [ ] Backup: screenshots in `docs/ui/` in case the live app fails
- [ ] Collect feedback as GitHub issues with the label `mvp-feedback`

## Exit ticket (fill in individually)
- One thing AI UI generation saved us time on:
- One thing we had to fix by hand after v0:
- One feedback item we will act on next session:
