# Agent entry

## Session

Every agent and reviewer loads the full contract first and after compaction.
First call: `npm run --silent agent -- --start "intent and paths"`. For a
factual lookup only (never for advice, plans or fixes) add `--intent=lookup`
before the quoted scope. Include sanitized task verbs and symptoms, not just
paths. Use the returned status, history, decision paths, plan and latest
progress once. Read the current phase of `docs/development-plan.md` and latest
handoff in `docs/memory/progress.md` if incomplete. Use returned task skills
once. Open applicable guides and any missing specialties. Pure lookups need no
implementation skills.

If execution is unavailable, read the first thirteen skills below in full, check
git status and recent commits and read both documents directly. If startup
fails, check the error and git status. If a required skill is missing or
unreadable, reply BLOCKED with its name and stop immediately. No task answer,
edits, lock refresh, completion or promotion. Never bypass a failed check with
partial reads.

Finish with hygiene and `docs/workflow.md`. The close command returns its
read-only checklist. Read the full workflow for changes. As the last tool call
run the returned --close command for read-only work, or recheck
`git status --short --branch` against entry manually. Report unexpected changes.
Never remove another person's files.

## Modes

Answer read-only. State one criterion for a small change. Otherwise agree a plan
in `docs/plans/`.

## Phases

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

Read SKILL.md in each applicable folder under `.agents/skills/`. The command
suggests specialties. The mandatory skills govern conflicts.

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
