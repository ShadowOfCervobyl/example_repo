# Agent entry

Plan a version bump for every commit, even docs. See docs/git-and-ci.md.

## Session

Every agent and reviewer starts here, including after compaction. First call:
`npm run --silent agent -- --start`, appending one `--skill=ID` per relevant
specialty below. Decide from the whole conversation, desired outcome, risks and
project state. Never match words or pass the prompt. Simple lookups need only
the core. Reuse returned skills and context. Open applicable guides. Reassess as
evidence changes and read additional skills directly. Check current phase in
`docs/development-plan.md` and latest `docs/memory/progress.md` if incomplete.

Without a runner read the first thirteen skills and both documents, check status
and recent commits. On startup failure inspect error and status. Missing or
unreadable mandatory skill? Reply BLOCKED, name it and stop. No answer, edits,
sync or promotion.

Finish with hygiene and `docs/workflow.md`. Last read-only call MUST run the
returned --close command (includes checklist) or compare git status against
entry manually. Report unexpected changes. Preserve others’ work.

## Modes

Answer read-only. State one criterion for a small change. Otherwise agree a plan
in `docs/plans/`.

## Phases

Before phase 0, agents must apply and verify GitHub protections (CI skill).

0. Define. User sign-off and `npm run check:docs -- --gate=product`.
1. Architect. Agree ADRs, design and tests.
2. Build tested slices.
3. Verify independently.
4. Sign off and commit.
5. Launch when authorized. Review outcomes.

## MUST

Follow the master plan, mandatory skills and `docs/guardrails.md`. Commit
locally on feature branches from staging. Use public module interfaces,
registered components and `src/content/strings.ts`. After token changes run
`npm run tokens:build`.

## MUST NOT

- Commit directly to staging or main. Push, merge, publish, deploy, tag or open
  a PR without authorization.
- Force push, reset hard, bypass hooks or weaken tests. Stop and ask about
  disputed failures.
- Read secret environment files, commit secrets, hardcode styling or edit
  generated bindings.

## Commands

`npm ci`, `npm run dev`, `npm run verify` for feedback. Require
`npm run verify:full` before completion.

## Definition of done

All 14 in `docs/definition-of-done.md` apply. Require explicit acceptance by the
prompt initiator.

1. **Built to plan.**
2. **Conventions followed.**
3. **Tests first.**
4. **Verify passes.**
5. **Clean and lean.**
6. **Works on the real path.**
7. **Docs updated.**
8. **Events and budgets hold.**
9. **Secure.**
10. **Independently reviewed.**
11. **Memory updated.**
12. **Signed off.**
13. **Committed; pushed only when told.**
14. **Evidence for every claim.**

## Docs index

`docs/agent-tools.md`, `docs/start-a-new-project.md`,
`docs/context-and-memory.md`, `docs/git-and-ci.md`.

## Skills

First thirteen mandatory. Choose others by purpose. Mandatory rules prevail.

- `gam`
- `repo-skills`
- `hygiene`
- `ci`
- `project-context`
- `ponytail`
- `deslop`
- `unslop`
- `orwell-writing`
- `caveman`
- `token-efficiency`
- `repo-memory`
- `context-budget`
- `project-architecture`
- `project-stack`
- `project-design`
- `product-management`
- `discovery`
- `visual-design`
- `platforms`
- `data-systems`
- `delivery`
- `assurance`
- `engineering`
- `growth`
- `media`
- `knowledge`
- `plan-a-change`
- `grilling`
- `tdd`
- `diagnosing-bugs`
- `codebase-design`
- `independent-review`
- `product-definition`
- `design-system`
- `accessibility`
- `analytics-tracking`
- `frontend-design`
