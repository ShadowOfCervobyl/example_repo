---
name: repo-memory
description: Run the session start and end routine and keep the memory files in the repository (the progress file, gotchas, ADRs, product decisions, and a handoff note for work stopped mid-task). Use at the start and end of every session, when a decision is made, when something surprises you, or when you must stop before the task is done.
license: MIT
---

# Repo memory

An agent remembers nothing between sessions; the repository does. `AGENTS.md`
(Session) states the routine, and `docs/context-and-memory.md` explains it and
fixes the format of every entry. This skill walks through both. Use those
formats as they are; do not invent new ones.

## What goes where

| What                                    | Where                                         | Format                                  |
| --------------------------------------- | --------------------------------------------- | --------------------------------------- |
| Where work stands, what comes next      | `docs/memory/progress.md`, newest entry first | Progress entries                        |
| A trap that will cost time again        | `docs/memory/gotchas.md`                      | Gotchas                                 |
| Work that stops before the task is done | the newest progress entry, as a handoff note  | Handoff notes                           |
| A choice inside a plan                  | the plan's decision log                       | `docs/plans/README.md`                  |
| A technical decision                    | an ADR in `tech/decisions/`                   | `tech/decisions/adr-000-template.md`    |
| A product decision                      | a record in `product/decisions/`              | `product/decisions/pdl-000-template.md` |
| A passed phase gate                     | its own progress entry                        | the phase, the date, who signed off     |
| A test you believe is wrong             | the progress entry, under Open                | `docs/guardrails.md`                    |

Progress entries, Gotchas and Handoff notes are sections of
`docs/context-and-memory.md`. Memory files are committed, so no secrets go in
them.

## Start a session

1. Read the newest entry in `docs/memory/progress.md`. If its status is partial
   or blocked, it is a handoff note: read Watch out, then take its Next.
2. Run `git log -10`. If it disagrees with the entry (another branch, newer
   commits), trust git and tell the user.
3. Run `npm run verify`. If it fails before you change anything, tell the user
   before you start.
4. Check the gotchas for the area you will touch:
   `rg -n "^## " docs/memory/gotchas.md`.
5. Pick one task: the entry's Next, or what the user asks. For a Planned change,
   open the plan file and read the end of its progress log.

## During the session

- A choice the plan did not settle goes in the plan's decision log. If it is a
  kind of decision the ADR or product decision template lists, write the record
  too, with the next free number (`ls tech/decisions product/decisions`): the
  plan file is deleted after release, the record stays.
- When a decision changes, write a new record and mark the old one superseded;
  do not rewrite the old one.
- When something surprises you, note it now; it becomes a gotcha at the end.
- When the context fills or you must stop, write the handoff note now
  (`context-budget`).

## End a session

1. Add a progress entry at the top of `docs/memory/progress.md`, in the Progress
   entries format. Done names the commits, Evidence names the commands and their
   results, and Next is one step a fresh session can take without asking.
2. Add a gotcha if something surprised you. Delete a gotcha that a check or the
   code now makes impossible, and say so in the commit.
3. Update the docs your change made stale (`docs/context-and-memory.md`, End a
   session, step 3).
4. Commit, for example `docs(memory): record the guest checkout session`.

## Stop in the middle of a task

1. Commit the steps that are finished. Never commit a stub
   (`docs/guardrails.md`, No placeholders in code); name the unfinished work
   under Watch out instead.
2. Write the handoff note as the newest progress entry. For a Planned change,
   also add a line to the plan's progress log.
3. If you are blocked, set the status to blocked and write the exact question
   for the user (`docs/guardrails.md`, When you are blocked).
4. A subagent that stops mid-task returns the handoff note as its reply, under
   2k tokens.

## Weak and useful entries

```text
Weak:   Next: carry on with checkout.
Useful: Next: task 3 of docs/plans/0007-guest-checkout.md; its first test,
        "a guest order keeps the email", is written and fails as expected.

Weak:   Evidence: all tests pass.
Useful: Evidence: npm run verify -> exit 0; npm run verify:full -> exit 0.

Weak:   Watch out: some things are half done.
Useful: Watch out: createOrder now accepts a missing userId, but the receipt
        email still reads it; task 4 fixes that.
```

Keep entries to what the next session needs; git keeps the history. The doc says
when to delete them.
