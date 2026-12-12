# Agent entry

## Session

Every agent, including children and reviewers, must load the full mandatory
bundle before work and after compaction. Run
`npm run --silent agent -- "task and paths"` from the root. Without Node or
shell access read each SKILL.md under `.agents/skills/` in order: gam,
repo-skills, hygiene, ci, project-context, ponytail, deslop, unslop,
orwell-writing, caveman, token-efficiency, repo-memory, context-budget. These
are mandatory for every task. Report any missing file. Read every additional
skill applicable to the task. Re-evaluate on scope changes.

Read `docs/development-plan.md` for the current phase and
`docs/memory/progress.md` for the latest handoff. Inspect status and recent
history. At close follow `docs/workflow.md` and `docs/definition-of-done.md`.
Update memory and remove your temporary artifacts. Report any missing gate.

## Modes

Answer read-only. For a small change state one testable sentence. Otherwise
agree a plan in `docs/plans/`. Search before asking for decisions.

## Phases

0. Define. Product gate and user sign-off.
1. Architect. Agree ADRs, design and tests. Obtain sign-off.
2. Build. Deliver tested vertical slices.
3. Verify. Run all suites, exercise the real path and review independently.
4. Sign-off and commit. Require both before declaring done.
5. Launch and learn. Release when authorized and review outcomes.

## MUST

Follow the master plan, mandatory skills, `docs/guardrails.md`, `docs/naming.md`
and `docs/coding-standards.md`. Commit locally on a feature branch. Run
regression tests before fixes. Document technical decisions in `tech/decisions/`
and product decisions in `product/decisions/`. Use only public module
interfaces. Compose pages from registered components. Keep strings in
`src/content/strings.ts`.

All fixes start from staging. Only the exact verified staging revision may
advance main.

## MUST NOT

- Commit directly to staging or main. Push, merge, publish, deploy, tag or open
  a PR without user authorization.
- Force push, reset hard, bypass hooks, weaken tests or lower thresholds. If a
  test seems wrong, stop that change, log it and ask.
- Read secret environment files or commit secrets. Use `.env.example` for names.
- Hardcode visual values or edit generated bindings.

## Commands

Run `npm ci` for setup, `npm run dev` for web, `npm run verify` for fast checks
and `npm run verify:full` before completion. Use `npm run tokens:build` after
token changes and `npm run check:docs -- --gate=product` before architecture.

## Definition of done

All 14 hold before work is called done; details: `docs/definition-of-done.md`.

1. **Built to plan.** Every acceptance criterion of the approved plan or the
   small change is met.
2. **Conventions followed.** Master plan, repo skills, naming and rules.
3. **Tests first.** Red for the right reason, then green; happy and edge cases.
4. **Verify passes.** All suites green on final code via `npm run verify:full`.
5. **Clean and lean.** Hygiene complete. No debris or disabled checks.
6. **Works on the real path.** Seen in the running app, not only in tests.
7. **Docs updated.** Consistent; `check:docs` passes; decisions recorded.
8. **Events and budgets hold.** Events fire; a11y and performance budgets met.
9. **Secure.** No secrets, inputs validated, no vulnerabilities or deprecated
   packages.
10. **Independently reviewed.** Fresh reviewer gets the plan and diff, not the
    author's notes; findings fixed or recorded.
11. **Memory updated.** Progress and gotchas written; follow-ups recorded.
12. **Signed off.** Prompt initiator accepts the final result.
13. **Committed; pushed only when told.** Local SHA, hooks on.
14. **Evidence for every claim.** Results shown; partial work called partial.

## Docs index

Start with `docs/agent-tools.md`, `docs/context-and-memory.md`,
`docs/start-a-new-project.md`, `docs/testing.md`, `docs/observability.md`,
`docs/analytics.md`, `tech/architecture.md`, `design/design-system.md` and
`product/README.md`.

## Skills

Read the corresponding SKILL.md. The mandatory bundle and approved repo rules
govern any conflicting procedure.

- `caveman`: Terse handoffs.
- `unslop`: Code, text and UI quality.
- `token-efficiency`: Control token cost.
- `ci`: Require green staging before promoting the tested SHA to main.
- `gam`: Run on entry for every agent and every handoff.
- `repo-skills`: Mandatory project governance for every task.
- `hygiene`: Required at task entry and exit, including interrupted work.
- `project-context`: Read on entry and update alongside project decisions.
- `project-architecture`: Apply the current module map and boundary decisions.
- `project-stack`: Use the selected runtimes, commands and integration
  conventions.
- `project-design`: Use current brand decisions and the actual component
  catalog.
- `product-management`: Shape a problem, PRD, roadmap, experiment or backlog.
- `discovery`: Research markets, competitors, APIs and uncertain claims.
- `visual-design`: Develop or revise visual direction, brand and interactions.
- `platforms`: Select and verify web, landing, iOS, Android or macOS profiles.
- `data-systems`: Design storage, migrations, caching, search and retrieval.
- `delivery`: Operate CI, infrastructure, releases and reliability.
- `assurance`: Review privacy, security, access and data handling.
- `engineering`: Implement APIs, web features, extensions and performance work.
- `growth`: Evaluate search, acquisition, experiments, pricing and launch.
- `media`: Plan imagery, video, motion, diagrams and sound.
- `knowledge`: Manage durable memory, documentation, learning and agent
  workflows.
- `plan-a-change`: Plan scope.
- `grilling`: Resolve ambiguity.
- `tdd`: Behavior changes.
- `diagnosing-bugs`: Failures.
- `codebase-design`: Module seams.
- `ponytail`: Minimal diff.
- `deslop`: Review edits.
- `independent-review`: Fresh probes.
- `repo-memory`: Record handoffs.
- `context-budget`: Long tasks.
- `product-definition`: Define the product.
- `design-system`: Tokens and components.
- `accessibility`: All UI.
- `analytics-tracking`: Events.
- `frontend-design`: Design options.
- `ux-writing`: Legacy reference, excluded from routing.
- `orwell-writing`: Clear prose.
