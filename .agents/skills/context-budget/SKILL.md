---
name: context-budget
description: Keep an agent's context small and its work resumable on long tasks. Read through the docs index, search before opening, read sections instead of whole files, hand broad searches and reviews to a subagent that returns under 2k tokens, and write state to files before the context fills. Use when a task spans many files or sessions, or the context is filling up or was compacted.
license: MIT
---

# Context budget

Everything an agent reads stays in its context window, and the work gets worse
as the window fills: early instructions fade and fixed mistakes come back. The
rules are in `docs/context-and-memory.md` (One task per session, Keep the
context small). This skill is the routine for following them on a long task.

## Before you start

1. Say the task in one sentence. If it holds two tasks, do one and record the
   other in `docs/memory/progress.md`.
2. Research, plan, then build. A Planned change keeps its plan in a file
   (`plan-a-change`): the file, not the conversation, carries the work from one
   session to the next.
3. Pick what to load from the What to load table in
   `docs/context-and-memory.md`. Load each item when a step needs it, not
   before.
4. Start in a fresh session for a new task, at a phase boundary, after a
   finished and tested piece of work, or when you go in circles.

## Find, then read

1. Start from the index: `AGENTS.md` (Docs index) names the doc for each topic.
2. Search before you open a file:
   - `rg -n "<term>" <folder>` for matching lines, `rg -l "<term>"` for files;
   - `rg --files | rg "<part of a name>"` to find a file by its name.
3. Read a section, not a file. List the headings with `rg -n "^#" <file>`, then
   read only the lines of the section you need (`sed -n '40,80p' <file>`, or
   your tool's offset and limit).
4. Never read these whole: lockfiles, the generated `src/styles/tokens.css` and
   `src/styles/tokens.ts`, build output, coverage reports, installed packages.
5. Read a file once. Note what you need from it (path, line, value) the first
   time.

## Keep tool output short

- `npm run verify` prints one line per check. When one fails, run that check
  alone (`npm run <name>`) and read the end of its output.
- Trim long output with `| tail -n 40`, or filter it with `rg`.
- Run `git log --oneline -10` and `git diff --stat` first, then the diff of the
  one file you need.

## Hand broad work to a subagent

Give a task to a subagent or a fresh session when it would fill your context
with text you will not keep: a search across many files, reading a whole area to
answer one question, a review (`independent-review`). The brief is all the
subagent knows, so make it complete:

```text
Task: <one question to answer>
Look in: <folders or files>. Skip: <what not to read>.
Change no files.
Return under 2k tokens: the answer; each finding with its file:line and at most
five quoted lines; what you could not check; the next step. No whole files.
```

Read the summary, then open only the lines it cites that you will change.

## Keep the work resumable

- Write state down as you go, not at the end: the plan's progress and decision
  logs after each task (`docs/plans/README.md`), decisions in their records,
  open questions in `docs/memory/progress.md`.
- Commit after each task, so the branch shows where the work stands.
- Watch for a filling context: the tool warns or compacts, you re-read a file
  you already read, a mistake you fixed comes back, the work drifts from the
  plan. Then write a handoff note (`docs/context-and-memory.md`, Handoff notes),
  commit, and go on in a fresh session that starts from `AGENTS.md` (Session).
- After a compaction, read the plan file and the newest progress entry again
  before the next step.

## Before each large read

- [ ] Did I search first?
- [ ] Do I need the whole file, or one section?
- [ ] Is it already in my context?
- [ ] Could a subagent read it and return a summary instead?
