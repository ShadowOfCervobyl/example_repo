# Context and memory

An agent starts each session with no memory of the last one, and it works worse
as its context fills. So the repository holds the memory in short files, and
each session loads only what its task needs. `AGENTS.md` (Session) states the
routine; this file explains it and fixes the formats of the memory files.
Skills: `repo-memory` for the routine and the files, `context-budget` for long
tasks.

## Start a session

1. Start with the `--start` command in `AGENTS.md`. Stop on missing skills.
2. Check the returned status, commits and newest `docs/memory/progress.md`
   entry. Read any truncated context you need directly.
3. Use the returned skill bodies once. For a change establish a focused
   baseline. For a read-only answer avoid installs and test startup. Full
   verification remains mandatory before closing changes.
4. Skim `docs/memory/gotchas.md` for the area you will touch:
   `rg -n "^## " docs/memory/gotchas.md` lists its headings.
5. Pick one task: the Next step of the newest entry, or what the user asks. For
   a Planned change, open its plan file in `docs/plans/`.

## One task per session

A session does one task: research it, plan it, build it, with the plan in a
file. Start a fresh session:

- for a new task, and at each phase boundary;
- after a finished and tested piece of work;
- when the agent repeats a mistake or goes in circles.

Keep the session while you iterate on or debug the same task. After the context
is compacted, read the plan file and the newest progress entry again before you
go on.

## Keep the context small

- Find docs through the index in `AGENTS.md` (Docs index); open only the one the
  task needs.
- Search before you open a file (`rg`, or your tool's search), then read the
  section you need, not the whole file.
- Send broad searches and reviews to a subagent that returns a summary under 2k
  tokens: findings, paths and the next step, never whole files.
- Link a doc instead of pasting it; quote only the lines that matter. Never
  paste a policy or a large diff into a prompt.
- Use one skill and one reference doc per step; add more only when the step
  needs them.
- Write the state down before the context fills: the plan's progress log, or a
  handoff note (below), so another session can go on.

## What to load

| Task                         | Read                                                                         |
| ---------------------------- | ---------------------------------------------------------------------------- |
| Any code                     | `docs/coding-standards.md`, `docs/naming.md`, `tech/architecture.md`         |
| Tests                        | `docs/testing.md`                                                            |
| UI                           | `design/design-system.md`, `design/components.md`, `design/accessibility.md` |
| Copy                         | `product/voice-and-tone.md`                                                  |
| Analytics events             | `docs/analytics.md`, `product/metrics.md`                                    |
| Data and schema              | `tech/data-model.md`                                                         |
| Endpoints and server actions | `tech/api-spec.md`                                                           |
| Auth, input, secrets         | `tech/security.md`                                                           |
| Public pages                 | `tech/seo.md`, `tech/performance.md`                                         |
| Branches, CI, releases       | `docs/git-and-ci.md`, `infra/README.md`                                      |
| What to build and why        | `product/README.md`, then the file it points to                              |

## End a session

1. Update `docs/memory/progress.md` (format below).
2. Add a gotcha to `docs/memory/gotchas.md` if something surprised you.
3. Update the docs your change made stale, in the same change: a new or changed
   module goes into the Module map in `tech/architecture.md`, a new pattern or
   boundary into `tech/architecture.md`, a decision into an ADR in
   `tech/decisions/` or a product decision in `product/decisions/`. These docs
   describe what the code does now, never what is planned; plans live in
   `docs/plans/`.
4. Commit (`docs/workflow.md`).

## Always-loaded files

`AGENTS.md` loads into every session: directly, or through `CLAUDE.md` or a
pointer file (`.github/copilot-instructions.md`, `.cursor/rules/agents.mdc`,
`.gemini/settings.json`), depending on the tool. So these files stay small:
`AGENTS.md` at most 150 lines and 9,216 bytes, `CLAUDE.md` at most 1,024 bytes,
both together under 10 KB, and each pointer at most 5 lines with no rules of its
own. `npm run check:docs` enforces the limits, and reports a pointer that uses a
rule word: must, never, always, should, only, required, do not or don't. A new
rule goes into the doc for its topic; `AGENTS.md` gets a line only when every
session needs it.

## Progress entries

When adding, changing, moving or deleting a project skill, stage the newest
entry with the skill and the version bump. The commit hook and CI compare the
newest entry with all entries in the parent. Include every field below and use
one status value. An unstaged note, an edited heading alone or a later commit
cannot supply the missing handoff. Reviewers still check the facts.

`docs/memory/progress.md` holds one entry per session, newest first, right under
the title. Write what the next session needs, not a diary; git keeps the
history.

```markdown
## <date>: <task in a few words>

- Status: done | partial | blocked
- Done: <what changed, with the commits>
- Evidence: <the commands you ran and their results>
- Next: <the next step>
- Open: <questions for the user, blockers, follow-ups>
```

- A passed phase gate gets its own entry: the phase, the date, who signed off.
- A test you believe is wrong, and the user's answer, go under Open
  (`docs/guardrails.md`).
- After each release, delete the entries of the released work.

## Gotchas

`docs/memory/gotchas.md` holds traps that cost time and will cost it again, not
every bug. One entry per trap:

```markdown
## <the trap, in a few words>

- Where: <file, command or tool>
- Symptom: <what you see>
- Cause: <why it happens>
- Fix: <what to do instead>
- Found: <date>, <task>
```

Delete an entry once a check or the code makes the trap impossible, and say so
in the commit.

## Handoff notes

When work stops in the middle of a task (the context is full, the session ends,
or you are blocked), the progress entry becomes a handoff note that a fresh
session can act on without asking:

```markdown
## <date>: <task in a few words>

- Status: partial | blocked
- Goal: <the plan file, or the one sentence of a small change>
- State: branch <name>, last commit <sha>; what passes and what fails now
- Done: <what changed, with the commits>
- Next: <the exact next step>
- Watch out: <half-done changes, traps, files not to touch>
- Open: <questions for the user>
```

For a Planned change, also add a line to the plan's progress log
(`docs/plans/README.md`). A subagent that stops mid-task hands back this note,
under 2k tokens; a finished one uses the report in `docs/workflow.md`.
