# AGENTS.md

Rules for every agent in this repository, a project template for a web app,
mobile app, landing page or full product. Default stack: Next.js App Router,
TypeScript, Tailwind CSS on design tokens, Vitest, Playwright; an ADR can
replace it. A rule lives here once; the docs explain it, and if one disagrees,
fix the doc. Checks enforce most rules; each finding says how to fix it.

## Session

- Start: read `docs/memory/progress.md`, run `git log -10` and `npm run verify`,
  then pick one task.
- End: update `docs/memory/progress.md`, add what surprised you to
  `docs/memory/gotchas.md`, update the docs your change made stale, commit.
- One task per session. Search before opening; read sections, not whole files
  (`docs/context-and-memory.md`).

## Modes

- **Answer**: questions and reviews; no writes.
- **Small change**: say it in one sentence, with nothing on the approval list;
  still test first.
- **Planned change**: write a plan file in `docs/plans/` first.
- Unclear request: ask numbered questions, each with a recommended answer.

## Phases

Each phase starts after the previous gate; details: `docs/development-plan.md`.

0. **Define**: complete the `product/` docs with the user. Gate: user sign-off
   and `npm run check:docs -- --gate=product` clean (no `TODO(phase-0)` left).
1. **Architect**: stack ADR, module map, data model, design-system foundation,
   tracking plan, CI and environments. Gate: user sign-off.
2. **Build** in vertical slices, test first. Gate: each slice meets the DoD.
3. **Verify**: `npm run verify:full`, real path, fresh review. Gate: all pass.
4. **Sign-off and commit**. Gate: the user signs off; the work is committed.
5. **Launch and learn**: release when the user says. Gate: metrics reviewed.

## MUST

- Work inside the approved scope; commit on a feature branch with a conventional
  message (`docs/workflow.md`).
- Before fixing a bug, write a regression test that fails on the current code.
- Take colour, space, type, radius, shadow and motion only from
  `design/tokens/`, then run `npm run tokens:build`; icons only from
  `src/components/icons`.
- Keep user-facing copy in `src/content/strings.ts`, written to
  `product/voice-and-tone.md`; `npm run check:ui` rejects banned phrases.
- Type analytics events in `src/lib/analytics` as `object_action` snake_case
  (`docs/analytics.md`); map each to a metric in `product/metrics.md`.
- Use another module only through `@/modules/<name>` (its `index.ts`).
- Record each decision: ADRs in `tech/decisions/`, product decisions in
  `product/decisions/`.
- Ask the user before any change `docs/guardrails.md` lists as needing approval
  (such as a dependency, schema, auth, CI, environment variables, payments or
  deleting files).

## MUST NOT

- Commit straight to `staging` or `main`; push, tag, deploy or publish, or open
  or merge a pull request, unless the user says so.
- Use `--no-verify`, force-push, `git reset --hard` or rewrite pushed history.
- Edit, skip or delete a failing test you think is wrong. Stop, ask the user,
  log it in `docs/memory/progress.md`.
- Disable a lint rule, lower a threshold or weaken a check to get green.
- Hard-code colours, px sizes or font stacks; edit the generated
  `src/styles/tokens.css` or `src/styles/tokens.ts`.
- Read `.env`, `.env.local`, `.env.*.local`, `.env.production` or
  `.env.staging`, or commit a secret. Variable names live in `.env.example`.

## Commands

```bash
npm ci                 # install; also sets up the git hooks
npm run dev            # dev server on http://localhost:3000
npm run verify         # fast checks, one line each; must pass
npm run verify:full    # verify, then integration, e2e with axe, build
npm run tokens:build   # after editing design/tokens/
npm run check:docs -- --gate=product   # phase 0 gate
```

Run one check alone with `npm run <name>`, using the name verify prints.

## Definition of done

All 14 hold before work is called done; details: `docs/definition-of-done.md`.

1. **Built to plan.** Every acceptance criterion of the approved plan or the
   small change is met.
2. **Conventions followed.** `docs/coding-standards.md` and `docs/naming.md`.
3. **Tests first.** Red for the right reason, then green; happy and edge cases.
4. **Verify passes.** `npm run verify` exits 0; `npm run verify:full` too for
   user-facing or cross-module changes.
5. **Clean and lean.** Lint, types, format clean; ponytail followed; deslop run.
6. **Works on the real path.** Seen in the running app, not only in tests.
7. **Docs updated.** Consistent; `check:docs` passes; decisions recorded.
8. **Events and budgets hold.** Events fire; a11y and performance budgets met.
9. **Secure.** No secrets, inputs validated, no high or critical advisory.
10. **Independently reviewed.** Fresh reviewer gets the plan and diff, not the
    author's notes; findings fixed or recorded.
11. **Memory updated.** Progress and gotchas written; follow-ups recorded.
12. **Signed off.** By the user or whoever asked.
13. **Committed; pushed only when told.** Conventional message, hooks on.
14. **Evidence for every claim.** Results shown; partial work called partial.

## Docs index

- Process: `docs/development-plan.md`, `docs/workflow.md`,
  `docs/definition-of-done.md`, `docs/guardrails.md`,
  `docs/context-and-memory.md`, `docs/git-and-ci.md`, `docs/plans/`,
  `docs/start-a-new-project.md`, `docs/checklists/`, `docs/runbooks/`
- Engineering: `docs/coding-standards.md`, `docs/naming.md`, `docs/testing.md`,
  `docs/analytics.md`, `docs/agent-tools.md`, `docs/glossary.md`,
  `docs/research/`
- Product (phase 0): `product/README.md`, `product/vision-and-strategy.md`,
  `product/personas.md`, `product/positioning.md`,
  `product/competitive-analysis.md`, `product/go-to-market.md`,
  `product/prd.md`, `product/metrics.md`, `product/brand.md`,
  `product/voice-and-tone.md`, `product/roadmap.md`, `product/user-stories.md`,
  `product/assumptions.md`, `product/open-questions.md`, `product/decisions/`
- Design: `design/design-system.md`, `design/tokens/`, `design/components.md`,
  `design/accessibility.md`, `design/ux-guidelines.md`,
  `design/design-workflow.md`, `design/ux-flows/`
- Tech: `tech/architecture.md`, `tech/tech-stack.md`, `tech/data-model.md`,
  `tech/api-spec.md`, `tech/security.md`, `tech/performance.md`, `tech/seo.md`,
  `tech/decisions/`, `infra/README.md`

## Skills

Read `.agents/skills/<name>/SKILL.md` for the skill that fits the task; where it
disagrees with this file or the docs indexed here, this file and those docs win.

- `plan-a-change`: a Planned change; write the plan file, then work it.
- `grilling`: a request or plan is unclear; question the user.
- `tdd`: any behaviour change; red, green, refactor.
- `diagnosing-bugs`: something is broken, failing or slow.
- `codebase-design`: designing a module, its interface or its seams.
- `ponytail`: any coding task; the smallest change that fully works.
- `deslop`: before review; strip generic machine-written patterns.
- `independent-review`: before sign-off; fresh-context review of plan and diff.
- `repo-memory`: session start and end; progress, gotchas, handoff notes.
- `context-budget`: long tasks; keep context small and work resumable.
- `product-definition`: phase 0; fill the `product/` templates with the user.
- `design-system`: changing tokens, icons or components; adding a colour.
- `accessibility`: any UI change; WCAG 2.2 AA and the axe smoke specs.
- `analytics-tracking`: adding or changing an analytics event.
- `frontend-design`: phase 1; propose type, palette and layout options for the
  direction in `product/brand.md`; `design-system` turns the choice into tokens.
- `ux-writing`: writing interface copy: labels, errors, empty states.
- `orwell-writing`: writing docs or prose in plain, concrete English.
