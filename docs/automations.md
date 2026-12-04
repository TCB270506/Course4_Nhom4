# Automations (Lab 05)

All tools live in the repo (project scope) and are committed, so every team member gets them after `git pull`
and a restart of Claude Code. Requirements: Node >= 20.12, `npm install` done once, Claude Code 2.x.

> ⚠️ **TODO before Session 6:** the cells marked `<…>` must be filled with **real numbers** (count from the
> AI Engineering Log / PR history, time measured with a stopwatch). Do not invent them.

## Part A – Repeated tasks we found

| Repeated task | Times (last 2 weeks) | Time per run | Fits |
|---|---|---|---|
| Run `npm test`, read the failures, ask the agent to fix the code, run again (Lab 04, US-02..US-04) | `<n>` | `<~min>` | Slash command → **/test-and-fix** |
| Review the diff against the PRD ACs + CLAUDE.md before opening a PR | `<n>` | `<~min>` | Subagent → **code-reviewer** |
| Open the browser and click through the main flow after a UI change | `<n>` | `<~min>` | MCP → **Playwright MCP** |
| Write the PR description from `git diff` + `docs/notes/us-XX.md` | `<n>` | `<~min>` | (not chosen) |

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

**Before vs. after** (measured on `<date>`, same broken line, same machine)

| | Manual | With /test-and-fix |
|---|---|---|
| Time (`<n>` failing tests) | `<min>` | `<min>` |
| Prompts typed | `<n>` | 1 |
| Quality | `<e.g. agent once changed the expected status in the test>` | `<e.g. never touched tests/ in n runs>` |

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

**Before vs. after** (measured on `<date>`, branch `<…>`)

| | Manual review | With code-reviewer |
|---|---|---|
| Time | `<min>` | `<min>` |
| Findings (real / false) | `<n / n>` | `<n / n>` |
| Planted `console.log` + missing validation caught? | `<yes/no>` | `<yes/no>` |

**Safety**
- Must NOT modify the repo → no `Edit`/`Write` in `tools`; the prompt forbids write commands
  (`sed -i`, redirects, `git add/commit/checkout/push`, `npm install`).
- Known gap: it still has `Bash`, and Bash can write files. The prompt is not a technical barrier.
  Mitigation: keep the **default permission mode** (every Bash command asks for approval), read each command
  before approving, never pre-approve `Bash(*)` for it, and run `git status` after the review.
- False findings: the prompt makes it open the file and check the line before reporting; we still verify each
  HIGH finding by hand and record any made-up finding here: `<…>`.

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
