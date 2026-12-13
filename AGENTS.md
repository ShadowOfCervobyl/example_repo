# Agent entry

Plan a version bump per commit. Shared skills and GAM are locked. See
docs/gam-approval.md.

## Session

Start and resume with `npm run --silent agent -- --start`, appending one
`--skill=ID` per need. Choose by context and risk. Never match words or pass the
prompt. Read relevant guides. Reassess with
`node scripts/repo-skills.mjs --skill=ID`. Check phase in
`docs/development-plan.md` and latest `docs/memory/progress.md` if incomplete.

No runner? Read all sixteen and both docs. Check status and recent commits.
Missing or unreadable mandatory skill? Reply BLOCKED, name it and stop. No
answer, edits, sync or promotion.

Finish with hygiene and `docs/workflow.md`. Check duplicates and residue. Run
--close last for read-only work. Without a runner check manually against entry.
Report unexpected changes. Preserve others’ work.

Answer read-only. State one criterion for a small change. Otherwise agree a plan
in `docs/plans/`.

Apply and verify GitHub protections before phase 0. Follow
`docs/development-plan.md` and `docs/guardrails.md`. Require product sign-off
and `npm run check:docs -- --gate=product` before architecture.

Use public module interfaces, registered components and
`src/content/strings.ts`. Run `npm run tokens:build` after token changes. Commit
on local features from staging.

## MUST NOT

- Commit directly to staging or main. Push, merge, publish, deploy, tag or open
  a PR without authorization.
- Force push, reset hard, bypass hooks or weaken tests. Stop and ask about
  disputed failures.
- Read secret environment files, commit secrets, hardcode styling or edit
  generated bindings.

Run `npm run verify:full` before completion.

## Definition of done

Require initiator acceptance. See `docs/definition-of-done.md`.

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

## Skills

First sixteen mandatory. Select by purpose. Discover project-* locally.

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
- `skill-creator`
- `grill-me`
- `handoff`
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
