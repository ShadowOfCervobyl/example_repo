# Plans

One plan file per Planned change (`docs/workflow.md`). The plan is the spec the
user approves, the task list the work follows, and the record of what happened.
The skill `plan-a-change` writes a plan and works it task by task.

## Files

- Name: `docs/plans/<nnnn>-<slug>.md`, numbered in order, the slug in
  kebab-case, such as `0007-guest-checkout.md`. `npm run check:docs` checks the
  names of plan files and the home-folder paths in them (`/home/<name>/...`),
  and nothing else: a plan names paths, scripts and links that do not exist yet.
- The status line says where the plan stands: draft, approved (by whom, when),
  done or dropped.
- The user approves the plan before work starts. A change to its scope or its
  acceptance criteria goes back to the user.
- When its work is released, delete the plan file; git keeps it, and its
  decisions live on as ADRs in `tech/decisions/` or product decisions in
  `product/decisions/`.

## Format

Each section holds what the work needs and no more; a section that does not
apply says why in one line.

```markdown
# Plan: <title>

- Status: draft | approved by <name> on <date> | done | dropped
- For: <story ID, issue or request>

## Context

Why this change, what exists today, the constraints. Link the docs; do not paste
them.

## Decisions

Each choice made and its reason. Open choices as numbered questions, each with a
recommended answer.

## Files

| File   | Change                   | Purpose          |
| ------ | ------------------------ | ---------------- |
| <path> | create, modify or delete | <what it is for> |

## Tasks

1. <a task small enough for one session>. First test: <the failing test>.
2. ...

## Acceptance criteria

- AC-1: <observable behaviour>, shown by <test, check or observation>.

## Security

Auth checks, input validation, error handling, personal data and secrets this
change touches, and how each is handled.

## Assumptions

What the plan takes as true without proof, and what happens if it is wrong.

## Verification

`npm run verify`, `npm run verify:full` when the change is user-facing or
crosses modules, and the real-path steps: what to open and what to see.

## Progress log

- <date> | <what changed> | <command> -> <result>

## Decision log

- <date> | <decision> | <reason>
```

## Working a plan

- Take the tasks in order, one per session where you can; each starts with its
  failing test (skill `tdd`).
- After each task, add a line to the progress log and commit.
- A choice made during the work goes into the decision log; if it is a kind the
  ADR or product decision template lists, write that record too (skill
  `repo-memory`). A choice that changes scope or acceptance criteria is asked
  first.
- When every acceptance criterion holds and the definition of done is met, set
  the status to done.
