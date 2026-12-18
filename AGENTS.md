# Agent entry

Read docs/agent-gates.md first. Stop on model/UI mismatch. Require 98% evidence
or explicit exception. Never infer intent. Bump each commit.

## Session

Start/resume with `npm run --silent agent -- --start`, preflight JSON on stdin.
Select `--skill=ID` by intent and risk. Never match keywords or pass prompts.
Read guides, phase and progress. Reassess with
`node scripts/repo-skills.mjs --skill=ID`.

Report setup each time. If incomplete, follow docs/clean-setup.md. Only read or
perform authorized repairs until rechecked. Missing verified runner or core
skill means BLOCKED. Stop.

Preserve others’ work. Finish with hygiene, docs/workflow.md and read-only
--close. Answer read-only. State one criterion for small edits, otherwise agree
a plan in docs/plans/.

Apply and verify GitHub protections before phase 0. Follow
docs/development-plan.md and docs/guardrails.md. Before architecture require
product sign-off and `npm run check:docs -- --gate=product`.

Use public module APIs, registered components and src/content/strings.ts. After
token edits run `npm run tokens:build`. Branch locally from staging.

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
- `pm-review`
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
- `anton`
- `matej`
- `project-personas`
- `karpathy-guidelines`
- `security-review`
