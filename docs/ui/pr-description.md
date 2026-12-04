# PR: feat(ui) – Tasks screen from v0 (Lab 06)

## What
- The Tasks screen was rebuilt from **v0 Option A (compact list)**: 11 votes vs 8 for Option B (board).
  See `docs/ui/design-prompts.md` for the prompts, timings and vote. The team still has to confirm the vote.
- **Why A:** a team of 4–5 people needs to see who / what / due date at a glance. One row per task works at 375 px,
  and the existing E2E/component locators stay the same. A board would need drag-and-drop and hides due dates on mobile.
- Tailwind CSS v4 with design tokens (`client/src/styles/tokens.css`). Tailwind's default palette and font sizes are switched off.
- Split: `pages/TasksPage.tsx` holds state and calls `client/src/api/tasks.ts`; `components/generated/` only render.
- Loading, error (with retry) and empty (with and without filters) states. Overdue rows are highlighted.
  Status changes send only `PUT { status }`.
- **No files in `server/` changed.** `git diff --stat chore/lab05-automations -- server/` is empty.

## Screenshots
| Desktop 1280 px | Mobile 375 px | API down |
|---|---|---|
| ![desktop](final.png) | ![mobile](final-mobile.png) | ![error](error-state.png) |

## Responsive & accessibility checklist
- [x] 375 px: no horizontal scroll (`scrollWidth` 375 = `clientWidth` 375)
- [x] Keyboard only: create a task (Tab → Title → Assignee → Add → Enter), change status (Tab to the select + arrow key), delete (Tab → Delete → Enter)
- [x] Visible focus outline on every focus stop (global `:focus-visible` plus an outline on inputs)
- [x] Every input/select has a visible `<label>` or `aria-label`; every button has text; no `div onClick`
- [x] No `<img>` (icons are inline SVG with `aria-hidden`), so there is no missing `alt`
- [x] Lighthouse Accessibility **100 desktop / 100 mobile**
  - The first run scored 95: Edit/Delete were `gray-500` on the overdue row `danger-bg` (4.41:1).
  - Fixed by changing them to `gray-900`.
- [x] Screen-reader announcements (`aria-live`) for add / save / delete
- [x] `npm run typecheck`, `npm test` (6 files, 33 tests) and `npm run test:e2e` are green, with **no test or locator changed**
- [x] Data persists after reload; API responses are 200/201

## Known limitations
- `<input type="date">`: Chromium's own calendar-picker button is a separate Tab stop. It shows only the browser's faint native focus ring, and we can't restyle it.
- The screenshots were taken before the contrast fix. The only visible difference is darker Edit/Delete text.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
