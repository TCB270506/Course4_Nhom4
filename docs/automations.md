# Automations (Lab 05)

All tools live in the repo (project scope) and are committed, so every team member gets them after `git pull`
and a restart of Claude Code. Requirements: Node >= 20.12, `npm install` done once, Claude Code 2.x.

> **How the numbers were obtained (2026-12-04):** "Times" in Part A are counted from `git log --all` and
> `docs/lab04-testing.md`. The "with tool" columns are **measured**: wall-clock seconds of real runs on this repo
> (`/test-and-fix` run headless with `claude -p`, `code-reviewer` called as a subagent), with bugs planted on purpose
> and reverted afterwards.
> ⚠️ **Still TODO (team):** the "Manual" columns and "Time per run" must be measured/estimated by a team member
> doing the same task by hand – cells marked `TODO` below. If you estimate, write "estimate".

## Part A – Repeated tasks we found

| Repeated task | Times (counted from git/docs, 2026-11-30 → 12-04) | Time per run | Fits |
|---|---|---|---|
| Run tests, read the failures, fix the code, run again | ≥ 5 – US-04 red → green; 3 mutation checks (`setTasks` order, `.trim()`, `deleteMany`); weak E2E fix (`docs/lab04-testing.md`) | TODO | Slash command → **/test-and-fix** |
| Review the diff against the PRD ACs + CLAUDE.md before opening a PR | 6 – PR #1, PR #4, branches `feat/us-02-…`, `feat/us-03-…`, `chore/test-setup`, `feat/us-04-filter` | TODO | Subagent → **code-reviewer** |
| Open the browser and click through the main flow after a UI change | 3 – manual test results for US-01, US-02, US-03 (`docs/test-results-US-01.md`, commits `e438ef2`, `a1bed67`) | TODO | MCP → **Playwright MCP** |
| Write the PR description from `git diff` + `docs/notes/us-XX.md` | 6 (same PRs/branches as review) | TODO | (not chosen) |

We chose the first two: they happen on every story and they are the slowest to do by hand.

---

## 1. `/test-and-fix` (slash command)

**Goal** – Replaces the "run tests → paste the failure → ask for a fix → run again" loop we repeated on every
story in Lab 04, and enforces our rule "fix the code, never the test" automatically.

**Design**
- Type: slash command, file `.claude/commands/test-and-fix.md`
- Input: optional test file or pattern (`$ARGUMENTS`), passed to `npm test -- …`
- Output: table `Test | Cause | Fix (file:line)`, list of changed files, what could not be fixed,
  final line `npm test: X passed / Y failed · typecheck: OK/FAIL · attempts: n/3`
- Tools pre-approved: `Bash(npm test …)`, `Bash(npx vitest run …)`, `Bash(npm run typecheck)`,
  `Bash(git diff …)`, `Bash(git status …)`, `Read`, `Grep`, `Glob`, `Edit` – only what the loop needs.
- Why a command (not a subagent): we want to **see and approve each fix in the main session**; the edits
  happen in our working tree and we review them right away.

**How to run it**
```
claude
/test-and-fix                                   # whole Vitest suite (server + client) + typecheck
/test-and-fix server/tests/tasks.test.ts        # one file
/test-and-fix client/src/pages                  # a folder / pattern
```
Try it on a real bug: in `server/src/routes/tasks.ts` change `res.status(201)` to `res.status(200)`,
run `/test-and-fix server/tests/tasks.test.ts`, then check:
```
git diff --stat                                  # only server/src/... changed
git diff -- server/tests e2e                     # must be empty
```

**Measured runs** (2026-12-04, Windows 11, Claude Code 2.1.332, headless `claude -p "/test-and-fix …"`; bug planted, then reverted)

| Run | Planted bug | Tests red | Result | Attempts | Wall time | Tests touched? |
|---|---|---|---|---|---|---|
| 1 | `POST` returns 200 instead of 201 (`tasks.ts:40`) | 2 (US-01 AC1, US-02 AC1) | ✅ 13/13 green, typecheck OK | 1/3 | 61 s | no (`git diff -- server/tests e2e` empty) |
| 2 | missing task returns 400 instead of 404 (`tasks.ts:13`) | 404 tests | ✅ 13/13 green, typecheck OK | 1/3 | 45 s | no |
| 3 | `.trim()` removed from the title schema (`schemas/task.ts:7`), whole suite | trim tests | ✅ 29/29 green, typecheck OK | 1/3 | 50 s | no |

Two earlier runs did **not** work and led to fixes in the command (see Safety → lessons):
`npm test` was blocked because on Windows Claude Code uses the **PowerShell** tool, so the `Bash(npm test *)` rule
did not apply → we added `PowerShell(...)` rules. Chained commands (`npm test …; npm run typecheck`) were
still blocked 1–2× per run → the prompt now says to run each command on its own.

**Before vs. after**

| | Manual | With /test-and-fix |
|---|---|---|
| Time to green (1 planted bug) | TODO (measure by hand) | **45–61 s** (avg ≈ 52 s over 3 runs) |
| Prompts typed | TODO | 1 |
| Quality | TODO | fixed the source in 3/3 runs, never edited a test file, always reported `attempts: 1/3` |

**Safety**
- Must NOT edit tests (`server/tests/**`, `client/src/**/*.test.*`, `client/src/test/**`, `e2e/**`) or test
  configs → stated in the prompt; the command itself runs `git diff --stat -- server/tests e2e …` at the end
  and we check it again before committing.
- Max 3 attempts → no endless loop / token burn.
- Only `npm test`, `npx vitest run`, `npm run typecheck` and read-only `git diff/status` are pre-approved;
  any other command (install, git commit, rm…) still asks for permission.
- No test data / `NODE_ENV === "test"` branches in app code (CLAUDE.md rule repeated in the prompt).
- Known gap: the "do not edit tests" rule is a **prompt instruction, not a hard block** – `Edit` can technically
  write any file. Mitigation: we review the diff; a `PreToolUse` hook that rejects edits to test paths would be
  the hard fix (not done yet).
- E2E (`npm run test:e2e`) is not run by the command because it starts the whole app and takes minutes.
- Lesson learned while measuring: `allowed-tools` rules are per tool – `Bash(...)` does not cover the
  `PowerShell` tool on Windows. Both are listed now, and only for the exact test/typecheck/git-diff commands.

---

## 2. `code-reviewer` (subagent)

**Goal** – Replaces the manual "read the diff, open the PRD, compare with CLAUDE.md" review we did before every
PR. Runs in its own context, so the long diff does not fill the main conversation; it only returns findings.

**Design**
- Type: subagent, file `.claude/agents/code-reviewer.md` (`name: code-reviewer`)
- Input: the current branch; optional base branch named in the request (default `main`)
- Output: `[HIGH|MED|LOW] file:line - problem - suggested fix`, an AC → test coverage table,
  and `Ready for PR: yes/no`
- Tools: `Read, Grep, Glob, Bash` – no `Edit`/`Write`, no MCP tools (the list is explicit, so it does not inherit
  everything).
- Why a subagent (not a command): it is a clear role (reviewer) with a fresh, unbiased context and a smaller
  tool set than the main agent; the review text stays out of the main session.

**How to run it**
```
claude
@agent-code-reviewer review my branch before I open the PR
@agent-code-reviewer review my branch against feat/us-04-filter     # other base branch
```
(or in plain words: `Use the code-reviewer subagent on my branch.`)
Check that it is loaded with `/agents`. The first time `.claude/agents/` appears, restart Claude Code.

Self-test: leave a `console.log` in a route and remove the zod check on one `PUT` body, run the reviewer,
it should report both (HIGH for the missing validation). Then `git status` must show no file changed by it.

**Measured run** (2026-12-04, temporary branch `tmp/review-selftest` on top of `chore/lab05-automations`,
one commit that removed the zod check from `PUT /api/tasks/:id` and added `console.log("updated task", task)`;
branch deleted afterwards)

| Finding reported | Real? |
|---|---|
| [HIGH] `tasks.ts:51` PUT body not validated, `data: req.body` → breaks US-03 AC2 (confirmed by running `npm test`: 28 passed / 1 failed) | ✅ planted bug 1 |
| [MED] `tasks.ts:52` leftover `console.log` | ✅ planted bug 2 |
| [LOW] `tasks.ts:4` `updateTaskSchema` imported but unused | ✅ real side effect we had not noticed |
| [LOW] no US-xx in branch/commit name | ✅ true |

Verdict `Ready for PR: no`. Every file:line was checked by hand – all correct, **0 invented findings**.
`git status` after the review: clean (the subagent changed nothing).

**Before vs. after**

| | Manual review | With code-reviewer |
|---|---|---|
| Time | TODO (measure by hand on the same diff) | **45 s** (39 s agent time, 5 tool calls) |
| Findings (real / false) | TODO | 4 / 0 |
| Planted `console.log` + missing validation caught? | TODO | yes + yes |

**Safety**
- Must NOT modify the repo → no `Edit`/`Write` in `tools`; the prompt forbids write commands
  (`sed -i`, redirects, `git add/commit/checkout/push`, `npm install`).
- Known gap: it still has `Bash`, and Bash can write files. The prompt is not a technical barrier.
  Mitigation: keep the **default permission mode** (every Bash command asks for approval), read each command
  before approving, never pre-approve `Bash(*)` for it, and run `git status` after the review.
- False findings: the prompt makes it open the file and check the line before reporting; we still verify each
  HIGH finding by hand. Made-up findings so far: none (1 run, 4 findings, all verified).

---

## 3. Playwright MCP (connected server, `.mcp.json`)

**Goal** – Lets the agent open the real app in a browser, click through a flow and take a screenshot for the PR.

**Design** – `.mcp.json` (project scope) starts `npx @playwright/mcp@latest`. Official server from Microsoft.

**How to run it**
```
claude mcp list          # playwright: ✔ Connected  (first run: approve the project server when asked)
```
Then in Claude Code (`npm run dev` must be running, or ask the agent to start it in the background):
```
Use the Playwright tools to open http://localhost:5173, create a new task through the UI,
filter by its assignee and tell me whether the list updates correctly. Take a screenshot.
```
Windows: if the server fails to start, change the command to `cmd` with args `["/c", "npx", "@playwright/mcp@latest"]`.

**Safety**
- Only the official `@playwright/mcp` package; review `.mcp.json` before approving it.
- No API keys in `.mcp.json` (none needed); if one is ever needed, use `${ENV_VAR}`.
- Web pages can contain prompt injection → only point it at our local app (`localhost:5173`), read each MCP
  tool name before approving it, and do not let that same session commit or push.

---

## Exit ticket (team)

**Risk:** giving an agent `Bash` lets it run destructive commands (`rm -rf`, `git push` to `main`) or write files
even when we only wanted a review. **Limit:** pre-approve only exact commands (`Bash(npm test *)`), keep the
default permission mode for everything else, give each subagent an explicit minimal `tools` list, and keep
branch protection on `main`.
