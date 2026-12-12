# Plan: make `example_repo` an agent-ready project template

Status: approved by the owner on 2026-12-11. S0 ran in a local session. A cloud
session runs W0 to W9 from this file and logs its progress at the end.

## Context

`ShadowOfCervobyl/example_repo` (private GitHub template; default branch `main`;
`staging` is 4 commits ahead of `main` and 0 behind, with the same files;
neither branch has protection or rulesets, checked 2026-12-11) seeds every new
project. Any agent (Claude Code, Codex, Cursor, Copilot, Gemini) on any machine,
with no local skills, must follow its rules and produce tested, modular,
documented, non-generic work on a small context budget. Project types: web app,
mobile app, landing page, full product.

What the audit and critique found (read through the GitHub API, no clone):

1. Rules on writing and committing contradict each other: read-only vs
   autonomous vs checkpoint commits vs "never commit to staging/main".
2. About 20k tokens load every session: `AGENTS.md` 349 lines, `CLAUDE.md` 161,
   the 646-line `docs/development-plan.md` marked required, 3 always-on Cursor
   rules; one rule repeated in 3 to 5 places.
3. More than 25 dangling references (`cn`, `zod`, `tailwindcss`,
   `npm run check-all`, `db:*`, six missing skills, `.pen` files).
4. Tokens hand-copied into `globals.css` under other names; nothing checks
   drift. Tailwind is documented but not installed.
5. Conventions mostly prose only; ESLint ignores `scripts/**` and configs.
6. CI: while `.template-ci` exists, unit tests, coverage, integration, knip,
   a11y, e2e and Lighthouse are skipped and counted as passed; sharded coverage
   merge broken; integration `continue-on-error`; echo-only deploys; shell
   injection in `release.yml`; Node 20 (end of life); `lint-workflows.yml` runs
   only on pull requests, so without a PR it never runs.
7. `.husky/pre-push` runs `scripts/verify-template.mjs`, which fails as soon as
   the planned moves happen; `--no-verify` is banned.
8. 2 critical and 23 high Dependabot alerts (`next` fixed in 15.5.28, `postcss`,
   `nanoid`, `sharp`, `js-yaml`, others).
9. Phase 0 thin: no go-to-market, one-line positioning, no brand identity, no
   per-event plan, placeholders with no gate.
10. Only Claude Code and Cursor supported; skills live outside the repo; the
    scaffold breaks its own rules.

Research (primary sources fetched this session; verified again in S0):

- `AGENTS.md` is the cross-tool standard. Claude Code reads it only when no
  `CLAUDE.md` exists, so `CLAUDE.md` imports `@AGENTS.md`. Codex caps the chain
  at 32 KiB; Gemini reads it through `context.fileName`; Copilot reads it.
- Vercel eval (2026-01-27): an index inside `AGENTS.md` scored 100%, skills 53
  to 79%; agents skipped the default skill in 56% of runs. Rules live in
  `AGENTS.md`; skills hold procedures.
- OpenAI harness engineering (2026-02-11): `AGENTS.md` of about 100 lines as a
  map, `docs/` as the system of record, linters whose errors say how to fix,
  plans with progress logs in the repo.
- Anthropic: progress file, one task per session, a check the agent can run.
  HumanLayer: under 300 lines, fewer is better.
- Agent Skills spec: `SKILL.md` with `name` (folder name, ≤64 chars) and
  `description` (≤1024), body under 500 lines. Codex, Copilot and Cursor read
  `.agents/skills`; Claude Code reads `.claude/skills`.
- Martin Fowler / Böckeler: TDD by prompt alone gave no better tests and cost 3x
  to 8.5x the tokens, so tests are enforced by checks, not instructions.

## Decisions (settled by the owner on 2026-12-11)

| #   | Decision                                                                                                                                                                                                                          |
| --- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| D1  | Edits happen in a Claude Code cloud session on the GitHub repo; never cloned onto the owner's Mac                                                                                                                                 |
| D2  | Curated, licence-checked skill set (section 6), not every installed skill                                                                                                                                                         |
| D3  | Memory as plain repo files                                                                                                                                                                                                        |
| D4  | Next.js scaffold stays the default stack; another stack replaces it through an ADR                                                                                                                                                |
| D5  | MIT licence for the template; third-party notices kept                                                                                                                                                                            |
| D6  | No pull request: fast-forward `staging` to the finished branch, then `main` to `staging`; full local verify before the push, CI checked after. Possible today: `main` is an ancestor of `staging` and neither branch is protected |
| D7  | Consolidate: one topic per file, `ai/` dissolved, duplicates merged                                                                                                                                                               |
| D8  | "Microservices" means a modular monolith: each module has its own folder, public API, tests and README and is maintained alone; a deployable service needs an ADR naming the trigger (deploy cadence, scaling, isolation)         |
| D9  | `LICENSE` holder: abyssLabs; each new project sets its own licence in phase 0                                                                                                                                                     |

## Execution

### S0: local session (done 2026-12-11; no clone of `example_repo`)

1. Record D1 to D9 in continuity.
2. Research verification: three fresh agents re-open every source cited in this
   session's two research reports and mark each claim supported, partly,
   unsupported or unreachable. Write `docs/research/agentic-repo-practices.md`
   from supported claims only (claim, URL, date), at most 120 lines, for people
   who maintain the template; agents never need it. Done here because the cloud
   sandbox cannot reach those sites by default.
3. Fetch the skills in section 6 at their pinned commits into the scratchpad:
   about 75 KB of text, licence files included. Approving this plan approves
   these downloads. Read every fetched file in full before it is committed.
   Strip owner and harness references from `orwell-writing` (read in full;
   there, words such as brain, cohort, floor and Phase A are harness terms); run
   the owner-terms grep over the whole set.
4. Seed commit through the Git Data API on a new branch `feat/agentic-template`
   cut from `staging` (blobs, a tree on the `staging` tree, a commit, the ref).
   Contents: `docs/plans/0001-agentic-template.md` (this plan without the
   appendices), `docs/research/agentic-repo-practices.md`, the copied skills
   under `.agents/skills/` with their licence files, `THIRD_PARTY_NOTICES.md`,
   `LICENSE` (MIT, abyssLabs). No workflow runs on this branch: CI listens to
   `main`, `staging` and `development` only.
5. Start the cloud session with the cloud brief (kept outside the repo) (target
   cloud, repository `ShadowOfCervobyl/example_repo`, fresh context). If the app
   refuses, write the brief to the scratchpad and give the owner its path, to
   paste into a new session at claude.ai/code on this repo. A cloud session
   never reports back here; the owner reads its result in its own window.

### Cloud session: one orchestrator, a fresh subagent per wave

The orchestrator holds the plan and short wave summaries only. Each wave, or
part of a wave, runs in a fresh subagent briefed with the plan path, its wave,
its files and its checks; it commits, logs progress in the plan file and returns
a summary under 2k tokens. If the session must stop, the next one resumes from
the plan's progress log. The feature branch is pushed only at green points: the
pre-push hook runs the checks, so W1's red-test commits stay local until W2
makes them pass.

| Wave              | Work                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| W0 Unblock        | One commit, no new code: delete `scripts/verify-template.mjs` and `.template-ci`; point `ci:template`, `ci:push` and both Husky hooks at the existing lint, typecheck and unit-test scripts; remove the CI branches `.template-ci` controlled; Node 22 through `.nvmrc` and `node-version-file`; ESLint size limits at `error` (test files exempt), and lint `scripts/**` and configs; fix any existing violation in the same commit                                                                                                                                                                                                                                                                               |
| W1 Red            | Tests first, on fixtures, for `check-docs`, `check-tests`, `check-ui`, `build-tokens`, `check-commit-msg`; run each red and log the failure                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| W2 Green          | Write the scripts until green; add them to `npm run verify` and the hooks; run them on the repo, and their failures become the to-do list                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| W3 Entry          | `AGENTS.md`, `CLAUDE.md`, `.gemini/settings.json`, `.github/copilot-instructions.md`, `.cursor/rules/agents.mdc`; `.claude/settings.json` denying reads of `.env`, `.env.local`, `.env.*.local` and `.env.production` (never `.env.example`), force push and hard reset; `.claude/skills` symlink; skills index; empty memory files                                                                                                                                                                                                                                                                                                                                                                                |
| W4 Docs           | Consolidate by area, one subagent each: `product/`, `design/`, `tech/`, `docs/`, `infra/`; fold milestones M0 to M6 into phases 0 to 5; fill gaps (go-to-market, positioning, brand, voice and tone, UX guidelines, analytics, guardrails, DoD, master plan, start-a-new-project with licence and repository-ruleset steps); remove every contradiction and dangling reference                                                                                                                                                                                                                                                                                                                                     |
| W5 Code           | ESLint rules; install Tailwind v4 (`tailwindcss`, `@tailwindcss/postcss`, PostCSS config) as ADR-002 already states; token build writing `src/styles/tokens.css` and `src/styles/tokens.ts`; one email template built from `tokens.ts` with a render test; React Native path documented; icon registry; typed events; `src/content/strings.ts`; demo page using all three registries; scaffold fixes; Playwright smoke spec with axe on every push and PR; CI fixes, `lint-workflows` also on push to `main` and `staging` when workflows change, unused `development` trigger dropped; dependency refresh within current majors until `npm audit --audit-level=high` is clean; Dependabot `groups` and `cooldown` |
| W6 Skills         | Original skills (section 6), `.agents/skills/README.md`, notices complete                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| W7 Verify         | Verification steps 1 to 4; fix and re-run                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| W8 Clean and quiz | Delete this plan from the tree (git history keeps it, and repositories made from a GitHub template start without history); confirm memory files are empty; `npm run verify` again; then the onboarding quiz and the owner-terms grep on the clean tree                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| W9 Land           | D6; then confirm both branches on one SHA and the AC-10 jobs green on it                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |

## Target layout (one topic per file)

| Path                                                                                   | Holds                                                                                                                                                                                                                                                                                                                                                                        | Comes from                                              |
| -------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------- |
| `AGENTS.md`                                                                            | Canonical entry, ≤150 lines, ≤9 KB: what this is, session start and end, modes and phases, MUST / MUST NOT, commands, 14 DoD titles, docs index, skills index                                                                                                                                                                                                                | rewrite                                                 |
| `CLAUDE.md`                                                                            | `@AGENTS.md` plus Claude-only notes, ≤1 KB                                                                                                                                                                                                                                                                                                                                   | rewrite                                                 |
| `.gemini/settings.json`, `.github/copilot-instructions.md`, `.cursor/rules/agents.mdc` | pointers to `AGENTS.md`, ≤5 lines, no rules restated                                                                                                                                                                                                                                                                                                                         | new; 7 Cursor rules and `.cursor/hooks/state/` deleted  |
| `.claude/settings.json`                                                                | deny rules                                                                                                                                                                                                                                                                                                                                                                   | new                                                     |
| `.agents/skills/<name>/`, `.claude/skills` → `../.agents/skills`                       | skills with licences                                                                                                                                                                                                                                                                                                                                                         | new                                                     |
| `README.md`, `CONTRIBUTING.md`, `LICENSE`, `THIRD_PARTY_NOTICES.md`                    | for people; CONTRIBUTING becomes a pointer                                                                                                                                                                                                                                                                                                                                   | rewrite / new                                           |
| `product/`                                                                             | Phase 0: `vision-and-strategy`, `personas` (with jobs to be done), `positioning`, `competitive-analysis`, `go-to-market`, `prd`, `metrics` (North Star, inputs, guardrails, metric-to-event map), `brand` (identity, personality, visual direction), `voice-and-tone` (copy rules, banned phrases), `roadmap`, `user-stories`, `assumptions`, `open-questions`, `decisions/` | merge `docs/00-context/`, `design/design-brief.md`, new |
| `design/`                                                                              | `design-system.md` (canonical), `tokens/` (`$value`/`$type` JSON in today's format; strict DTCG 2025.10 later if a tool needs it), `components.md`, `accessibility.md`, `ux-guidelines.md` (persona-led, research of similar products, states, platform conventions), `design-workflow.md` (tool-neutral), `ux-flows/`                                                       | consolidate 11 files                                    |
| `tech/`                                                                                | `architecture.md` (big picture, module map, boundaries, fitness checks), `tech-stack.md` (default plus swap table for mobile and landing page), `data-model`, `api-spec`, `security`, `performance`, `decisions/`                                                                                                                                                            | fix contradictions                                      |
| `docs/`                                                                                | `development-plan.md` (≤250 lines), `definition-of-done.md`, `workflow.md`, `guardrails.md`, `context-and-memory.md`, `coding-standards.md`, `naming.md`, `testing.md`, `analytics.md`, `git-and-ci.md`, `agent-tools.md`, `start-a-new-project.md`, `glossary.md`, `memory/`, `plans/` (format README only), `research/`, `checklists/`, `runbooks/`                        | merge and move                                          |
| `infra/`                                                                               | `README.md` holding the local, staging and production notes; infrastructure code goes here when a project adds it                                                                                                                                                                                                                                                            | merge 3 files                                           |
| `tests/`                                                                               | `e2e/` (Playwright smoke spec per critical journey, axe inside), `integration/`; unit tests sit next to the code inside each module                                                                                                                                                                                                                                          | `tests/accessibility/` folds into `e2e/`                |
| `scripts/`                                                                             | `check-docs`, `check-tests`, `check-ui`, `build-tokens`, `check-commit-msg`, each with tests                                                                                                                                                                                                                                                                                 | new or merged                                           |
| `src/`                                                                                 | default scaffold obeying every rule: `modules/`, `components/ui`, `components/icons`, `content/strings.ts`, `lib/analytics`, `emails/`, `styles/tokens.css` and `tokens.ts` (generated)                                                                                                                                                                                      | fix                                                     |
| removed                                                                                | `ai/`, `NAMING_CONVENTIONS.md` (moved), `scripts/verify-template.mjs`, `.template-ci`, `docs/vibe-coding-guide.md`, `docs/anthropic-resources.md`, `docs/ai-tools-comparison.md`, `docs/agent-ide-matrix.md`, `docs/template-customization.md` (became start-a-new-project), duplicate glossary, `tests/*/README.md` stubs                                                   |                                                         |

## 3. Workflow and phases

- Modes: **Answer** (no writes), **Small change** (one sentence; still test
  first), **Planned change** (plan file in `docs/plans/`). Unclear request:
  numbered questions, each with a recommended answer.
- Agents work inside the approved scope and commit on feature branches. They
  never commit straight to `staging` or `main`, and never push, merge, deploy or
  publish unless the user says so. This replaces the four conflicting rules. For
  new projects, `start-a-new-project.md` gives the `gh api` commands for
  rulesets that block direct pushes to `main` and `staging` (a template does not
  pass on rulesets).
- Phases: **0 Define** → gate: user sign-off and
  `npm run check:docs -- --gate=product` finds no `TODO(phase-0)` → **1
  Architect** (stack ADR, module map, data model, design-system foundation,
  tracking plan, CI and environments) → gate: user sign-off → **2 Build** in
  vertical slices, test first → **3 Verify** → **4 Sign-off and commit** → **5
  Launch and learn**.
- Branch flow for projects: `feat/*` → PR → `staging` → promote to `main`.
  Conventional commits.

## 4. Rules and the check behind each

| Rule                                                                                                                                                                                                                                                                                                                                                                                                              | Check                                                                                                                                                                                     |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `AGENTS.md` ≤150 lines and ≤9 KB; `CLAUDE.md` ≤1 KB; pointer files ≤5 lines with no MUST or NEVER; every index path exists; every `npm run x` in docs exists; relative links resolve; skill frontmatter valid; `.claude/skills` resolves; doc names kebab-case; the 14 DoD titles match in `AGENTS.md`, `docs/definition-of-done.md` and the PR template; no absolute home-directory path (`/Users/…`, `/home/…`) | `scripts/check-docs.mjs`                                                                                                                                                                  |
| Functions ≤50 lines (test files exempt), files ≤300, complexity ≤10, depth ≤3, params ≤4                                                                                                                                                                                                                                                                                                                          | ESLint core rules at `error`, also on `scripts/**` and configs                                                                                                                            |
| Other modules only through `@/modules/<name>` (its `index.ts`); no barrels in shared folders                                                                                                                                                                                                                                                                                                                      | one `no-restricted-imports` entry holding all patterns, with a fixture test per pattern                                                                                                   |
| Tokens are the only source of colour, space, type, radius, shadow, motion; generated files never edited                                                                                                                                                                                                                                                                                                           | `build-tokens --check`                                                                                                                                                                    |
| No raw colours, px sizes or font stacks outside generated tokens; no banned phrase in `strings.ts`                                                                                                                                                                                                                                                                                                                | `scripts/check-ui.mjs`                                                                                                                                                                    |
| Icons only through `src/components/icons`                                                                                                                                                                                                                                                                                                                                                                         | `no-restricted-imports`                                                                                                                                                                   |
| Test first; happy path and edge cases per criterion; regression test before every bug fix; never weaken a test                                                                                                                                                                                                                                                                                                    | `scripts/check-tests.mjs` against the base branch: deleted tests, `.skip`, lowered thresholds; Playwright `forbidOnly`; Vitest rejects `.only` in CI                                      |
| Coverage ≥80% on lines, branches, functions, statements                                                                                                                                                                                                                                                                                                                                                           | Vitest thresholds, `coverage.include` set to `src/**` and `scripts/**`, no sharding                                                                                                       |
| Happy path always works; WCAG 2.2 AA                                                                                                                                                                                                                                                                                                                                                                              | Playwright smoke spec per critical journey with `@axe-core/playwright`, on every push and PR                                                                                              |
| Events typed, `object_action` snake_case; consent before non-essential tracking                                                                                                                                                                                                                                                                                                                                   | TypeScript types plus a unit test in `src/lib/analytics`                                                                                                                                  |
| Dead code                                                                                                                                                                                                                                                                                                                                                                                                         | knip with its Next and Vitest plugins                                                                                                                                                     |
| Conventional commits                                                                                                                                                                                                                                                                                                                                                                                              | Husky `commit-msg` → `check-commit-msg`; CI over the pushed range                                                                                                                         |
| No secrets; secret env files never read by agents                                                                                                                                                                                                                                                                                                                                                                 | gitleaks `git` and `dir`, failing when the CLI is missing; `.claude/settings.json` deny                                                                                                   |
| CI hygiene                                                                                                                                                                                                                                                                                                                                                                                                        | read-only `permissions`, actions pinned to SHAs, `concurrency`, deploys skipped unless `vars.DEPLOY_ENABLED`, release notes through env, Node from `.nvmrc`, workflow lint on push and PR |

`npm run verify` runs the fast set with one summary line per check;
`npm run verify:full` adds integration, e2e with axe, build and Lighthouse. New
dev dependencies: `tailwindcss`, `@tailwindcss/postcss`, `lucide-react`,
`@axe-core/playwright`.

## 5. Definition of done (the 14 titles)

1. Built to the approved plan; every acceptance criterion met.
2. Follows repo structure, rules and naming.
3. Tests first, failing for the right reason, then green: happy path and edge
   cases per criterion; regression test for every bug; unit, integration and e2e
   as the change needs.
4. `npm run verify` exits 0 locally; `verify:full` for user-facing or
   cross-module changes.
5. Lint, types and format clean; no rule disabled; no threshold lowered; no
   hard-coded design value; ponytail and deslop pass on code, copy and docs.
6. App observed working on the real path, not only through tests.
7. Docs updated and consistent; `check:docs` passes; ADR or product decision
   written for any decision.
8. Planned events fire; accessibility and performance budgets hold.
9. No secrets; inputs validated at trust boundaries; no new high or critical
   audit finding.
10. Reviewed by a fresh-context reviewer given the plan and the diff only;
    findings fixed or recorded.
11. `docs/memory/progress.md` and `gotchas.md` updated; follow-ups recorded.
12. Signed off by the user or whoever asked.
13. Committed locally with a conventional message, never `--no-verify`; pushed
    only when told.
14. Nothing claimed without evidence; partial work reported as partial.

For this change, sign-off is the owner's approval of this plan plus the
instruction to land; the cloud session's final report lists everything for
review.

## 6. Skills (17)

| Skill                | Source                                                                       | Action                                                                           |
| -------------------- | ---------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| `ponytail`           | DietrichGebert/ponytail @14f133a35df6 `skills/ponytail`, MIT, 3.5 KB         | copy in S0                                                                       |
| `tdd`                | mattpocock/skills @26fa27ad6814 `skills/engineering/tdd`, MIT, 7.7 KB        | copy in S0                                                                       |
| `grilling`           | same repo, `skills/productivity/grilling`, 2 KB                              | copy in S0                                                                       |
| `diagnosing-bugs`    | same repo, `skills/engineering/diagnosing-bugs`, 10 KB                       | copy in S0                                                                       |
| `codebase-design`    | same repo, `skills/engineering/codebase-design`, 11.8 KB                     | copy in S0                                                                       |
| `ux-writing`         | content-designer/ux-writing-skill @98cacde4ba2d, MIT, 15.3 KB                | copy in S0                                                                       |
| `frontend-design`    | anthropics/skills @c82f95bc9d46 `skills/frontend-design`, Apache-2.0, 9.4 KB | copy in S0                                                                       |
| `orwell-writing`     | the owner's own skill, MIT with the template                                 | copy in S0, owner and harness references removed                                 |
| `deslop`             | upstream has no licence                                                      | write original in W6                                                             |
| `context-budget`     | headroom (source unknown) and token-efficiency (no licence) cannot be copied | write original in W6, from a description of the behaviour, not from either file  |
| `repo-memory`        | none                                                                         | original: session start and end, progress, gotchas, decisions, handoff           |
| `plan-a-change`      | none                                                                         | original: spec and tasks in `docs/plans/`                                        |
| `independent-review` | none                                                                         | original: fresh context, plan plus diff, correctness, requirement gaps, security |
| `product-definition` | upstream licence unclear                                                     | original over the `product/` templates                                           |
| `design-system`      | third-party versions do not fit this pipeline                                | original                                                                         |
| `accessibility`      | none                                                                         | original: WCAG 2.2 AA, axe in Playwright                                         |
| `analytics-tracking` | none                                                                         | original                                                                         |

Licence files fetched with them: ponytail `LICENSE` 1,071 B; mattpocock/skills
`LICENSE` 1,068 B; ux-writing `LICENSE` 1,074 B; frontend-design `LICENSE.txt`
10,174 B. Copied skills keep `agents/openai.yaml` where present; each is checked
for links to skills outside this set and adapted (MIT and Apache allow it;
notices kept). Frontmatter: `name`, `description`, optional `license`,
`metadata`, `disable-model-invocation`. Bodies under 500 lines. Each skill is
named by at least one workflow step or DoD item. Not copied: caveman,
playwright-best-practices (26 KB body, over the spec limit), to-spec,
to-tickets, code-review (they need Pocock's setup skill).

### Adaptations found in S0 (do them in W6)

- `tdd`, `diagnosing-bugs` and `codebase-design/DESIGN-IT-TWICE.md` read
  `GLOSSARY.md`: point them at `docs/glossary.md`.
- `tdd` sends refactoring to a `code-review` skill that is not in this set:
  point it at `independent-review`.
- `ux-writing` links to `references/`, `examples/`, `templates/` and
  `docs/figma-integration.md`, which were not copied: point those lines at
  `product/voice-and-tone.md` and `design/accessibility.md`, or drop them; drop
  the ChatGPT note.
- `ponytail` has an `argument-hint` frontmatter key that only Claude Code reads:
  allow it in `check-docs` or move it under `metadata`, and log the choice.
- `frontend-design` is Apache-2.0: section 4(b) requires a notice in any file
  you change.
- The `check-docs` home-path check must be case-sensitive: `tdd/mocking.md` has
  `/users/${id}` URLs.
- Codex loads each skill's name, description and path at start, capped at 2% of
  context or 8,000 characters. Keep every `description` under about 400
  characters; `ux-writing`'s is 811.

### Tool facts found in S0 (use in W3 and W4; sources in the research doc)

- Cursor became Grok Build on 2026-11-30; its docs now live on docs.grok.com and
  still describe `.cursor/rules/*.mdc` rules and AGENTS.md. Name both in
  `docs/agent-tools.md`.
- Gemini CLI reads AGENTS.md when `context.fileName` lists it. For unpaid and
  Google One users, Antigravity CLI replaced Gemini CLI on 2026-06-18.
- Claude Code still reads skills only from `.claude/skills` (feature request for
  `.agents/skills` still open), so the symlink stays.
- GitHub Copilot reads skills from `.github/skills`, `.claude/skills` or
  `.agents/skills`.

## 7. Memory and context budget (`docs/context-and-memory.md`)

- Start: read `docs/memory/progress.md`, `git log -10`, run `npm run verify`,
  pick one task. End: update progress, add a gotcha if something surprised you,
  commit.
- One task per session; research, plan, implement, with the plan as a file;
  start fresh at phase boundaries.
- Read through the index; search before opening; read sections, not files; send
  broad searches and reviews to subagents that return summaries under 2k tokens.
- Always-loaded files: `AGENTS.md` plus `CLAUDE.md`, under 10 KB together.

## Acceptance criteria

- AC-1 Always-loaded files are exactly `AGENTS.md`, `CLAUDE.md` and the three
  pointer files; `check-docs` enforces their size limits and that pointers
  restate no rule.
- AC-2 `check-docs` finds no dangling path, script or link; two fresh-agent
  consistency passes over push rules, DoD, commands, paths and phases log
  nothing open after fixes.
- AC-3 Phase 0 templates exist (vision and strategy, personas and jobs,
  positioning, competition, go-to-market, PRD, metrics, brand, voice and tone,
  roadmap), each with guidance and a `TODO(phase-0)` marker the product gate
  checks.
- AC-4 `docs/development-plan.md` defines phases 0 to 5 with gates and
  artifacts; `check-docs` confirms the 14 DoD titles match in all three places.
- AC-5 Every rule in section 4 has its check, and `npm run verify` and
  `verify:full` exit 0.
- AC-6 Exactly the 17 skills in section 6, valid frontmatter, notices complete;
  the owner-terms grep (list in the cloud brief) finds nothing outside
  `LICENSE`; a fresh session lists the skills through `.claude/skills`.
- AC-7 Memory files exist empty with headings; `AGENTS.md` plus `CLAUDE.md`
  under 10 KB.
- AC-8 `docs/research/agentic-repo-practices.md` holds only claims a fresh
  verifier re-opened and confirmed.
- AC-9 A fresh subagent given only the 12 questions in the cloud brief, starting
  from `AGENTS.md` on the clean tree (W8), answers 12 of 12 with cited paths.
- AC-10 `main` and `staging` on one SHA; on that commit these CI jobs ran and
  passed (skipped counts as failed): secrets, audit, quality, unit and coverage,
  integration, dead code, smoke e2e with axe, build, docs check, workflow lint.
- AC-11 `LICENSE` (MIT, abyssLabs) at the root; `THIRD_PARTY_NOTICES.md` lists
  every copied skill with source, commit and licence.

## Verification

1. `npm ci && npm run verify && npm run verify:full` in the sandbox; Playwright
   may use the preinstalled Chrome (`CHROME_PATH`).
2. The W1 log shows every script test red before its code existed.
3. Two fresh-agent consistency passes (AC-2) in W7; the onboarding quiz (AC-9)
   and the owner-terms grep in W8, on the clean tree.
4. A fresh reviewer given the plan and the diff only; findings fixed or
   recorded.
5. After landing: `gh api repos/ShadowOfCervobyl/example_repo/branches` shows
   one SHA for both, and the AC-10 jobs passed on it.
6. No independent critic from the owner's local tooling runs: it needs a local
   checkout, which D1 rules out. The final report says so.

## Risks

- The cloud sandbox has a network allowlist; npm installs should work, other
  sites may not. S0 does all web and cross-repo work.
- The sandbox's git proxy may refuse pushes to `staging` and `main`. Then the
  session pushes only its branch, writes the SHAs in its report and stops; the
  owner asks the local session (or any machine with `gh`) to fast-forward both
  refs through the API, still without a clone:
  `gh api -X PATCH repos/ShadowOfCervobyl/example_repo/git/refs/heads/staging -f sha=<sha> -F force=false`,
  then the same for `main`.
- If the sandbox cannot read Actions results, the report gives the landed SHA,
  and CI is checked from the owner's machine with `gh run list --commit <sha>`.
- A push to `staging` starts `cd-staging` through `workflow_run`, which uses the
  copy on `main`: the old echo-only deploy runs once. Harmless.
- Copied skills drift from upstream: `.agents/skills/README.md` records source
  and commit.
- `.claude/skills` as a symlink needs `core.symlinks` on Windows
  (`docs/agent-tools.md` says so). If a fresh Claude Code session does not list
  the skills through it, keep the real folder at `.claude/skills`, link
  `.agents/skills` to it, and log which tools were checked.
- A long session may compact its context: the orchestrator keeps only summaries,
  and the plan's progress log allows a clean restart.

## Progress log

One line per step: date, wave, what changed, the command that proves it and its
result.

- 2026-12-11 | W0 | Deleted `scripts/verify-template.mjs` and `.template-ci`;
  `ci:*` scripts and both hooks repointed |
  `git grep -n -e verify-template -e template-ci -- . ':!*.md'` -> no output
- 2026-12-11 | W0 | Workflows on Node 22 via `.nvmrc`; `.template-ci` branches
  removed from `ci.yml` | `grep -n 'node-version' .github/workflows/*.yml` ->
  all `node-version-file: .nvmrc`; YAML parses
- 2026-12-11 | W0 | ESLint size limits at `error`; `scripts/**` and configs
  linted; `validateToken` split to meet complexity 10 | `npm run lint` -> exit
  0, 0 warnings
- 2026-12-11 | W0 | Gates | `npm run typecheck`, `npm test`,
  `npm run format:check`, `npm run ci:push`, `sh .husky/pre-push` -> exit 0 each
  (commit f428395)
- 2026-12-11 | W0 | Vendored skills restored to the seeded bytes and excluded
  from Prettier | `git diff de6f92c --stat -- .agents/skills` -> empty;
  `npm run format:check`, `npm run lint`, `sh .husky/pre-push` -> exit 0
- 2026-12-11 | W1 | Vitest collects `{src,scripts}/**` and
  `tests/{unit,integration,accessibility}/**` test files (scripts/ tests in the
  node environment); shared helpers in `scripts/test-support.mjs` |
  `npm run typecheck`, `npm run lint`,
  `npx prettier --check scripts vitest.config.ts` -> exit 0 each
- 2026-12-11 | W1 | Red tests for check-docs (96 cases) |
  `npx vitest run scripts/check-docs.test.mjs` -> exit 1, first failure
  `Error: Cannot find module './check-docs.mjs'`, no tests collected
- 2026-12-11 | W1 | Red tests for check-tests (34 cases) |
  `npx vitest run scripts/check-tests.test.mjs` -> exit 1, first failure
  `Error: Cannot find module './check-tests.mjs'`, no tests collected
- 2026-12-11 | W1 | Red tests for check-ui (38 cases) |
  `npx vitest run scripts/check-ui.test.mjs` -> exit 1, first failure
  `Error: Cannot find module './check-ui.mjs'`, no tests collected
- 2026-12-11 | W1 | Red tests for build-tokens (40 cases, the rules of
  `scripts/validate-tokens.js` included) |
  `npx vitest run scripts/build-tokens.test.mjs` -> exit 1, first failure
  `Error: Cannot find module './build-tokens.mjs'`, no tests collected
- 2026-12-11 | W1 | Red tests for check-commit-msg (54 cases) |
  `npx vitest run scripts/check-commit-msg.test.mjs` -> exit 1, first failure
  `Error: Cannot find module './check-commit-msg.mjs'`, no tests collected
- 2026-12-11 | W1 | Red suite totals | `npx vitest run scripts` -> exit 1, 5 of
  5 files fail at load, no tests collected (0.9 s); `npm test` -> 5 files
  failed, 2 passed (the existing `src/` tests, 5 cases)
- 2026-12-11 | W1 | Test mechanics checked against throwaway no-op modules in
  the session scratchpad, outside the repo and never committed |
  `npx vitest run` there -> 262 cases collected, 93 pass (accept and ignore
  cases), 155 fail on assertions, 14 skipped behind a failed `beforeAll`, no
  helper errors, 2.8 s
- 2026-12-11 | W1 | Privacy and secret checks | both privacy `git grep` commands
  of wave-rules (with `--untracked`) -> no output; `gitleaks dir scripts` -> no
  leaks found
- 2026-12-11 | W2 | lint-staged runs Prettier and ESLint on
  `*.{js,jsx,mjs,cjs,ts,tsx,mts,cts}` and Prettier on
  `*.{json,jsonc,json5,md,mdx,css,scss,less,html,yaml,yml}` | script matching
  every tracked and untracked file with lint-staged's picomatch options against
  `prettier.getFileInfo` and `ESLint.calculateConfigForFile` -> 0 gaps in 158
  files
- 2026-12-11 | W2 | Red: shared helpers `scripts/lib/{cli,files,git}.mjs` and
  edge cases of check-commit-msg (scissors line, CRLF, leading blank lines) |
  `npx vitest run scripts/lib scripts/check-commit-msg.edge.test.mjs` -> exit 1,
  each file fails at load with `Cannot find module`
- 2026-12-11 | W2 | Green: `scripts/check-commit-msg.mjs` and the three helpers
  | `npx vitest run scripts/check-commit-msg scripts/lib` -> 5 files, 84 tests
  pass; `node scripts/check-commit-msg.mjs --range origin/main..HEAD` ->
  `check-commit-msg: ok`
- 2026-12-11 | W2 | Red: check-ui edge cases (comments, file types, several
  values per line), `sortFindings`, `scripts/lib/source.mjs` |
  `npx vitest run scripts/check-ui scripts/lib` -> exit 1:
  `Cannot find module './check-ui.mjs'` / `'./source.mjs'`,
  `sortFindings is not a function`
- 2026-12-11 | W2 | Green: `scripts/check-ui.mjs`, npm script `check:ui` |
  `npx vitest run scripts/check-ui scripts/lib` -> 6 files, 84 tests pass;
  `npm run check:ui` -> exit 1, 84 findings (82 in `src/styles/globals.css`,
  missing voice guide, missing `src/content/strings.ts`)
- 2026-12-11 | W2 | Red: check-tests edge cases (README and snapshot deletions,
  source with another extension, renamed source, comments, nested and
  commented-out thresholds, unrelated history, dash-led base, `--base=<ref>`,
  not a git repo) | `npx vitest run scripts/check-tests` -> exit 1, both files
  fail at load with `Cannot find module './check-tests.mjs'`
- 2026-12-11 | W2 | Green: `scripts/check-tests.mjs`, npm script `check:tests` |
  `npx vitest run scripts/check-tests` -> 2 files, 46 tests pass;
  `npm run check:tests` -> exit 0, `check-tests: ok`
- 2026-12-11 | W2 | Red: build-tokens edge cases (font stacks, weight keywords,
  numbers, curves, camelCase groups, rem and % dimensions, bad values per type,
  composite types, bare values, empty groups, reference chains, group and
  cross-type references, broken references reported once, duplicate paths, empty
  `design/tokens/`, non-object top level, unchanged files left alone, check mode
  on bad input) | `npx vitest run scripts/build-tokens` -> exit 1, both files
  fail at load with `Cannot find module './build-tokens.mjs'`
- 2026-12-11 | W2 | Green: `scripts/build-tokens.mjs` with
  `scripts/lib/token-{tree,values,refs,output}.mjs`; npm scripts `tokens:build`,
  `tokens:check`; `scripts/validate-tokens.js` and its npm script deleted,
  `scripts/setup.sh` runs `tokens:check`; generated files excluded from
  Prettier, ESLint and coverage | `npx vitest run scripts/build-tokens` -> 2
  files, 72 tests pass
- 2026-12-11 | W2 | Generated `src/styles/tokens.css` (99 variables in `@theme`)
  and `src/styles/tokens.ts` from today's `design/tokens/tokens.json`; not wired
  into the app (W5) | `npm run tokens:build` -> `build-tokens: ok`;
  `npm run tokens:check` -> exit 0; `npx tsc --noEmit`,
  `npx eslint . --max-warnings 0`, `npx prettier --check .`, `npx knip` -> exit
  0
- 2026-12-11 | W2 | Red: check-docs edge cases (CRLF, double-backtick code,
  closing hashes, `~~~` and longer closing fences, unclosed fence, reference
  definitions, root-relative and `%20` link targets, links in inline code, a
  broken link in a root file reported once, flags after `npm run`, a bare
  `npm run`, missing package.json, frontmatter forms, unclosed frontmatter,
  missing name, folder without SKILL.md, missing AGENTS.md, `.claude/skills` as
  a file, DoD reference fallback, item without a bold title, heading without a
  list) | `npx vitest run scripts/check-docs` -> exit 1, both files fail at load
  with `Cannot find module './check-docs.mjs'`
- 2026-12-11 | W2 | Green: `scripts/check-docs.mjs` with
  `scripts/lib/{markdown,frontmatter,doc-entry,doc-refs,doc-skills,doc-dod}.mjs`;
  npm script `check:docs` | `npx vitest run scripts/check-docs` -> 2 files, 117
  tests pass
- 2026-12-11 | W2 | False positive found on the repo run: `@/types/shared.types`
  (an import specifier) was flagged though `src/types/shared.types.ts` exists.
  Red test added, then fixed: `@/` tokens may leave out the extension or
  `/index` | red: 1 failed (2 findings, expected 1); green:
  `npx vitest run scripts/check-docs` -> 119 tests pass; `npm run check:docs` ->
  86 findings, all repo content
- 2026-12-11 | W2 | Coverage measures every code file in `src/` and `scripts/`
  (tests, the test helper, type-only files and the generated
  `src/styles/tokens.ts` excluded), thresholds stay 80/80/80/80, no sharding;
  `allowOnly: !process.env.CI`; JSX compiled for tests so untested `.tsx` files
  are counted | `npm run test:coverage` -> 16 files, 385 tests pass; lines
  96.25%, branches 93.58%, functions 98.34%, statements 96.21%; a probe test
  with `.only` -> exit 1 under `CI=1` (`Unexpected .only modifier`), exit 0
  without
- 2026-12-11 | W2 | Red: `scripts/gitleaks-local.test.mjs` (both modes with
  redacted JSON reports, the working-tree copy, findings with fingerprints,
  missing CLI with install hints, gitleaks errors, missing report, no git repo,
  main and CLI through a fake gitleaks on PATH) |
  `npx vitest run scripts/gitleaks-local` -> exit 1, the file fails at load: the
  old script runs gitleaks and calls `process.exit` on import
- 2026-12-11 | W2 | Green: `scripts/gitleaks-local.mjs` rewritten with an
  injectable runner | `npx vitest run scripts/gitleaks-local` -> 14 tests pass;
  `npm run gitleaks` -> `gitleaks-local: ok` in 0.9 s; an AWS key in an
  untracked probe file -> 1 finding, exit 1 (probe deleted)
- 2026-12-11 | W2 | Red: `scripts/verify.test.mjs` (check lists, keeps going
  after a failure, one summary line per check with seconds, failing output after
  the summaries, closing line, e2e flag, `runScript` exit code, both streams and
  extra arguments, `main` against a project of quick npm scripts, usage errors)
  | `npx vitest run scripts/verify.test` -> exit 1,
  `Cannot find module './verify.mjs'`
- 2026-12-11 | W2 | Green: `scripts/verify.mjs`; npm scripts `verify` and
  `verify:full` | `npx vitest run scripts/verify.test` -> 15 tests pass;
  `npm run verify` -> 17.5 s, exit 1: 8 PASS, FAIL check:docs and check:ui (repo
  content); `npm run verify:full` -> 32.9 s, exit 1, the same two failures,
  test:integration, test:e2e and build PASS
- 2026-12-11 | W2 | Hooks: `.husky/commit-msg` runs
  `node scripts/check-commit-msg.mjs "$1"`; `.husky/pre-push` runs
  `npm run verify`; pre-commit stays lint-staged + typecheck. Removed `ci:push`,
  `ci:template`, `ci:pr`, `test:e2e:smoke:optional` and
  `scripts/run-smoke-e2e-if-present.mjs`; kept `ci:commit` |
  `sh -e .husky/commit-msg <message 'Fixed stuff.'>` -> exit 1 (subject-format);
  `<message 'fix(hooks): check messages'>` -> exit 0; `sh -e .husky/pre-push` ->
  runs verify, exit 1 on check:docs and check:ui only; this commit passed the
  commit-msg hook
- 2026-12-11 | W2 | Ran verify on the repo; the raw findings of the failing
  checks, grouped by check, went to the orchestrator as the W2 to-do list.
  Counts per check: lint 0, typecheck 0, format:check 0, test:coverage 0 (lines
  96.25%), check:tests 0, tokens:check 0, deadcode 0, gitleaks 0; check:docs 114
  (52 path, 45 npm-script, 5 naming, 4 entry-size, 3 pointer, 3 dod, 1
  skill-link, 1 skill); check:ui 84 (45 raw-color, 37 raw-px, 2 banned-phrase) |
  `npm run verify` -> exit 1,
  `verify: 2 of 10 checks failed: check:docs, check:ui`
- 2026-12-11 | W3 | Rewrote `AGENTS.md` (what the repo is, session start and
  end, three modes, phases 0-5 with one-line gates, MUST and MUST NOT, commands,
  the 14 DoD titles, docs index, index of the 17 skills) and `CLAUDE.md`
  (`@AGENTS.md`, then three Claude Code notes) | `wc -l -c AGENTS.md CLAUDE.md`
  -> `145 7441 AGENTS.md`, `11 493 CLAUDE.md` (pair 7,934 bytes; limits 150
  lines, 9,216 and 10,240 bytes); `node scripts/check-docs.mjs` -> 0 entry-size
  findings (W2 baseline 4)
- 2026-12-11 | W3 | Pointers `.cursor/rules/agents.mdc` (alwaysApply),
  `.github/copilot-instructions.md` and `.gemini/settings.json`
  (`context.fileName` lists AGENTS.md); deleted the other seven Cursor rule
  files and the Cursor hook state folder | check-docs -> 0 pointer findings
  (baseline 3)
- 2026-12-11 | W3 | `.claude/settings.json` deny list (four secret env files,
  force pushes, `git reset --hard`); `.claude/skills` committed as a relative
  symlink to `.agents/skills`; `knip.json` project excludes `.claude/**` |
  `git ls-files -s .claude/skills` -> mode 120000; check-docs -> 0 skill-link
  findings (baseline 1); a probe file under `.agents/skills` was reported twice
  by knip before the exclusion and once after; Prettier, ESLint and tsc scanned
  it once with no change
- 2026-12-11 | W3 | Definition of done in three places with the same 14 titles
  in the same order: `AGENTS.md`, new `docs/definition-of-done.md` (what each
  item needs and its evidence), the DoD section of
  `.github/PULL_REQUEST_TEMPLATE.md` | check-docs -> 0 dod findings (baseline 3)
- 2026-12-11 | W3 | `docs/memory/progress.md` and `docs/memory/gotchas.md`: one
  heading each, no entries (AC-7) | `cat` -> `# Progress`, `# Gotchas`
- 2026-12-11 | W3 | Final checks | `npm run lint`, `npm run format:check`,
  `npm run typecheck` -> exit 0; both privacy greps -> no output; five commits
  passed pre-commit and commit-msg; `npm run verify` -> exit 1,
  `verify: 2 of 10 checks failed: check:docs, check:ui`; check:docs 137 (91
  path, 40 npm-script, 5 naming, 1 skill; 0 entry-size, pointer, dod,
  skill-link); the W3 files hold only path findings for paths W4 and W5 create
  (35 in AGENTS.md, 4 in the DoD doc); the Cursor deletions added 5 path
  findings in files W4 and W5 own; check:ui 84, unchanged
- 2026-12-11 | W4 | Product: moved the phase-0 docs into `product/` with
  kebab-case names (`PRD.md` -> `prd.md`, `user-personas.md` -> `personas.md`,
  `decisions/PDL-001-template.md` -> `decisions/pdl-000-template.md`, the three
  `docs/00-context/` files -> `vision-and-strategy.md`, `assumptions.md`,
  `open-questions.md`, `design/design-brief.md` -> `brand.md`) and fixed every
  path that named them | check-docs 137 -> 129: 6 AGENTS.md path and 2 naming
  findings gone, none added
- 2026-12-11 | W4 | Product: merged `product/glossary.md` into
  `docs/glossary.md` (a Project terms section and a North Star entry), then
  deleted it | check-docs 129, no new finding
- 2026-12-11 | W4 | Product: rewrote the ten existing templates (guidance, an
  example, one `TODO(phase-0)` marker per section the user decides, landing-page
  notes) and added `README.md` (fill order, project types, sign-off),
  `positioning.md`, `go-to-market.md` and `voice-and-tone.md` (copy rules, 62
  banned phrases) | `npm run check:docs -- --gate=product` -> 67 markers in 14
  files; check-docs 132, the product files hold only the 7 forward-reference
  findings; check:ui 84 -> 83 (voice-file finding gone); lint, format:check and
  typecheck exit 0; privacy greps no output

- 2026-12-11 | W4 | Design: renamed with `git mv`
  `design/design-system-central.md` -> `design-system.md`,
  `component-library.md` -> `components.md`, `ai-design-workflow.md` ->
  `design-workflow.md`, and fixed every path that named them except in
  `design/search-discovery.md` (tech) | check-docs 132 -> 129: 3 AGENTS.md and 1
  `product/brand.md` forward-reference findings gone, 1 added at
  `design/search-discovery.md:182`
- 2026-12-11 | W4 | Design: tokens: `duration.normal` 250 -> 200 ms, new
  `lineHeight` (tight, normal, relaxed) and `easing` (`out`, `inOut`) groups,
  status colours -> the 700 steps and `border.strong` -> neutral 500 for AA,
  tier descriptions rewritten; generated files rebuilt in the same commit |
  `npm run tokens:build` and `npm run tokens:check` -> `build-tokens: ok`;
  `npx vitest run scripts/build-tokens` -> 72 tests passed
- 2026-12-11 | W4 | Design: merged `color-palette.md` and `typography.md` into
  `design-system.md` (token flow, real CSS and Tailwind names, colour roles with
  AA pairs, type, space, radius, shadow, motion, modes, add a colour) and
  deleted them; rewrote `tokens/README.md`, `components.md` and
  `accessibility.md`; made `design-workflow.md` tool-neutral and deleted
  `pencil-guide.md`; added `ux-guidelines.md`; updated both `ux-flows/`
  templates | check-docs 129 -> 123; `design/` holds 6 forward-reference
  findings plus `search-discovery.md:182`; no `--token-*`, `validate-tokens`,
  `test:a11y`, `.pen` or milestone label left in the design files
- 2026-12-11 | W4 | Design: final checks | `npm run verify` -> exit 1,
  `verify: 2 of 10 checks failed: check:docs, check:ui` (check:docs 123,
  check:ui 83 unchanged, all in `src/`); lint, typecheck, format:check,
  test:coverage, check:tests, tokens:check, deadcode and gitleaks pass; both
  privacy greps -> no output; AGENTS.md unchanged
- 2026-12-11 | W4 | Tech: renamed with `git mv`
  `tech/decisions/ADR-000-template.md` -> `adr-000-template.md`,
  `ADR-001-framework-choice.md` -> `adr-001-framework-choice.md`,
  `ADR-002-styling-approach.md` -> `adr-002-styling-approach.md` and
  `design/search-discovery.md` -> `tech/seo.md`; fixed every path that named
  them, with path-only edits in 8 files of other areas; ADR-001 points at
  `docs/coding-standards.md` instead of `.cursor/rules` | check-docs 123 -> 119:
  3 naming findings, the ADR-001 `.cursor` path and the AGENTS.md `tech/seo.md`
  path gone, 1 forward reference added; `git grep -n 'ADR-0'` -> no file path
  left in the old form except the check-docs test fixture
- 2026-12-11 | W4 | Tech: R9: `.gitignore` ignores `.env`, `.env.local`,
  `.env.*.local`, `.env.production` and `.env.staging`; the deny list in
  `.claude/settings.json` adds `Read(.env.staging)`; the AGENTS.md MUST NOT line
  names all five | `git check-ignore -v` -> the seven names tried are ignored,
  `.env.example` is not; the settings file parses; AGENTS.md 145 lines, 7,457 B
- 2026-12-11 | W4 | Tech: rewrote `tech/architecture.md` (modular monolith,
  folders, modules, module map, boundaries with their checks, services, errors),
  `tech/tech-stack.md` (installed, chosen in phase 1, swap table, mobile path,
  adding a package) and the three ADRs | check-docs 119 -> 134: 2 old stack
  findings gone, 17 forward references added
- 2026-12-11 | W4 | Tech: rewrote `tech/security.md` and `tech/performance.md`;
  the incident runbook points at the renamed section | check-docs 134 -> 136:
  both `ci:push` findings gone, 4 forward references added
- 2026-12-11 | W4 | Tech: `tech/data-model.md` and `tech/api-spec.md` became
  phase-1 templates | check-docs 136 -> 135: `src/lib/db/schema.ts` and three
  `db:*` findings gone, 3 forward references added
- 2026-12-11 | W4 | Tech: tightened `tech/seo.md` (186 -> 95 lines) | check-docs
  135, the `design/design-system-central.md` finding replaced by 1 forward
  reference
- 2026-12-11 | W4 | Tech: merged `infra/environments/` into `infra/README.md`
  and deleted the folder; `tests/integration/README.md` points at it |
  check-docs 135 -> 130: the 6 findings in `infra/environments/` gone, 1 forward
  reference added; `git grep infra/environments` -> no output
- 2026-12-11 | W4 | Tech: named each folder once in the stack tables |
  check-docs 130 -> 126
- 2026-12-11 | W4 | Tech: final checks | `npm run verify` -> exit 1,
  `verify: 2 of 10 checks failed: check:docs, check:ui` (check:docs 126, of
  which 23 in `tech/` and `infra/`, all forward references; check:ui 83
  unchanged, all in `src/`); lint, typecheck, format:check, test:coverage,
  check:tests, tokens:check, deadcode and gitleaks pass; `npm run lint` and
  `npm run format:check` exit 0; both privacy greps -> no output; AGENTS.md 145
  lines, 7,457 B; CLAUDE.md unchanged
- 2026-12-11 | W4 | Docs-process: renamed `docs/template-customization.md` to
  `docs/start-a-new-project.md` (git mv) and fixed the links to it in
  `tests/README.md`, `docs/runbooks/incident-response.md`,
  `docs/compliance-checklist.md` (Adopter block) and `docs/agent-ide-matrix.md`
  | `git grep -n template-customization` outside this plan -> 5 lines, all in
  `docs/compliance-checklist.md` and `ai/context/codebase-map.md` (docs-eng)
- 2026-12-11 | W4 | Docs-process: rewrote `docs/development-plan.md` as phases 0
  to 5 with artifacts, steps and the gates of `AGENTS.md`; no milestone numbers,
  `ci:*` scripts, `validate-tokens`, Zod or Core Web Vitals numbers |
  `wc -l docs/development-plan.md` -> 177; check:docs on it -> 7 findings, all
  forward references (docs-eng, W5a)
- 2026-12-11 | W4 | Docs-process: added `docs/workflow.md` (modes, unclear
  requests, change loop, branches, commits, report) and `docs/guardrails.md`
  (approval list, registry check, stop and ask, a wrong test, blocked) |
  check:docs -> 1 finding (forward reference to `docs/testing.md`) and 0
- 2026-12-11 | W4 | Docs-process: added `docs/context-and-memory.md` (session
  start and end, what to load, always-loaded files, progress, gotcha and handoff
  formats) | check:docs -> 4 findings, all forward references (docs-eng)
- 2026-12-11 | W4 | Docs-process: added `docs/git-and-ci.md` (hooks as built,
  branch flow, pull requests, promotion, the AC-10 jobs, `DEPLOY_ENABLED`,
  Dependabot, branch protection); `tests/README.md` links it instead of the old
  CI tiers | check:docs -> 1 finding (forward reference to `docs/testing.md`)
- 2026-12-11 | W4 | Docs-process: rewrote `docs/start-a-new-project.md`
  (template, rulesets, Dependabot, licence, names, first round trip, phase 0);
  deleted `scripts/setup.sh` and its row in `scripts/README.md` | the `protect`
  function run against a stub `gh` printed valid ruleset JSON for both branches;
  check:docs -> 0 findings; `git grep setup.sh` outside this plan -> no output
- 2026-12-11 | W4 | Docs-process: added `docs/plans/README.md` (file name,
  statuses, format, working a plan) | check:docs -> 0 findings
- 2026-12-11 | W4 | Docs-process: rewrote `README.md` for people, turned
  `CONTRIBUTING.md` into a 7-line pointer, deleted `docs/README.md`; fixed the
  links in `.github/ISSUE_TEMPLATE/config.yml` and
  `docs/pre-launch-checklist.md` | check:docs -> README 1 finding (forward
  reference to `docs/agent-tools.md`), CONTRIBUTING 0
- 2026-12-11 | W4 | Docs-process: `docs/git-and-ci.md` states the squash subject
  as GitHub applies it (the pull request title, or the only commit's subject) |
  GitHub REST docs, `squash_merge_commit_title` -> `PR_TITLE` or
  `COMMIT_OR_PR_TITLE`
- 2026-12-11 | W4 | Docs-process: final checks | `npm run verify` -> exit 1,
  `verify: 2 of 10 checks failed: check:docs, check:ui` (check:docs 126 -> 88,
  14 in docs-process files, all forward references to docs-eng and W5a files;
  check:ui 83, all in `src/`); `npm run lint` and `npm run format:check` exit 0;
  both privacy greps -> no output;
  `git diff 1e7fe31 -- AGENTS.md docs/definition-of-done.md docs/memory docs/research`
  -> empty
- 2026-12-11 | W4 | Docs-eng: moved `NAMING_CONVENTIONS.md` to `docs/naming.md`
  (git mv, rewritten in the same commit, so git shows a delete and an add):
  files with the check behind each, code, API, database (its only home), records
  and IDs; branches, commits, events and token names linked | check:docs on it
  -> 0 findings
- 2026-12-11 | W4 | Docs-eng: added `docs/coding-standards.md`,
  `docs/testing.md` and `docs/analytics.md` | a throwaway lint probe in `src/`
  (deleted, never committed) -> `consistent-type-definitions` and
  `ban-ts-comment` errors and a `no-console` warning; check:docs on them -> 3
  findings, all forward references to W5a paths (`src/lib/analytics`,
  `src/content/strings.ts`, `src/components/icons`)
- 2026-12-11 | W4 | Docs-eng: added `docs/agent-tools.md` from the plan and the
  research doc only, with MCP rules in place of the connector cards | check:docs
  on it -> 0 findings; both privacy greps -> no output
- 2026-12-11 | W4 | Docs-eng: the research doc writes .cursor/skills,
  .github/skills and .codex/skills without backticks | `git show 5a18a90` ->
  backticks and one Prettier rewrap only; check:docs on it 3 -> 0
- 2026-12-11 | W4 | Docs-eng: rewrote `docs/glossary.md`: Project terms and
  North Star kept, repository terms linked to the doc that owns each |
  check:docs on it -> 0 findings
- 2026-12-11 | W4 | Docs-eng: moved the pre-launch checklist to
  `docs/checklists/pre-launch.md` in its own commit, then rewrote it to link the
  owning docs; deleted `docs/compliance-checklist.md`; fixed
  `product/go-to-market.md` and `docs/runbooks/incident-response.md` (`ci:pr` ->
  `verify:full`) | `git show --stat -M 535abdb` -> one rename, 0 lines changed;
  check:docs on the three files -> 0
- 2026-12-11 | W4 | Docs-eng: deleted `ai/` (15 files),
  `docs/vibe-coding-guide.md`, `docs/anthropic-resources.md`,
  `docs/ai-tools-comparison.md` and `docs/agent-ide-matrix.md`; removed the
  `/ai/` line from `.github/CODEOWNERS` | `git grep` for every removed name
  outside this plan -> only `scripts/check-docs.test.mjs:559,563` (test
  fixtures, left alone)
- 2026-12-11 | W4 | Docs-eng: final checks | `npm run verify` -> exit 1,
  `verify: 2 of 10 checks failed: check:docs, check:ui` (check:docs 88 -> 27: 22
  forward references to W5a paths, 2 to W5b paths in `tests/e2e/README.md`, 3 in
  W6 skills; check:ui 83, all in `src/`); `npm run lint` and
  `npm run format:check` exit 0; both privacy greps -> no output; `AGENTS.md`
  unchanged (145 lines, 7,457 B)
- 2026-12-11 | W5 | W5a: installed `tailwindcss` and `@tailwindcss/postcss`
  4.3.5 (dev) and `lucide-react` 1.90.0; added `postcss.config.mjs`; rewrote
  `src/styles/globals.css` (Tailwind and `tokens.css` imports, namespace resets,
  motion defaults, focus ring, scans `src/` only) | `npm run build` -> exit 0;
  the built CSS holds token utilities only (no `bg-white`, `shadow-*`,
  `font-sans`, and none of the docs' examples)
- 2026-12-11 | W5 | W5a: set `"type": "module"` in `package.json` | Prettier,
  ESLint, Vitest and `playwright test --list` -> 0 MODULE_TYPELESS_PACKAGE_JSON
  warnings; `npm run build` and `next start` -> exit 0, HTTP 200
- 2026-12-11 | W5 | W5a: added the icon registry and `Icon`, `Button`,
  `src/content/strings.ts`, `src/lib/analytics` (event list, consent gate,
  silent provider), `WelcomeEmail` with `renderEmail`, module `feedback`, and
  the demo page and layout on them, each with tests | `npx vitest run src` ->
  pass; mutating the code (consent check removed, `track` call removed,
  `aria-hidden` inverted, a hex and a px literal in the email) -> 7 tests red
  for those reasons, green again after restoring
- 2026-12-11 | W5 | W5a: one `no-restricted-imports` pattern list in
  `eslint.config.js` and `eslint.config.test.ts` (11 fixtures) |
  `npx vitest run eslint.config.test.ts` -> 11 passed; widening the module regex
  and dropping the lucide pattern -> 2 red
- 2026-12-11 | W5 | W5a: knip finds entries with its Next and Vitest plugins |
  `npx knip` -> exit 0; a probe unused export and an orphan file in `src/` ->
  both reported, then removed
- 2026-12-11 | W5 | W5a: deleted `src/README.md`, `src/config/app.config.ts` and
  `src/config/app.config.test.ts`; `shared.types.ts` keeps `ApiResponse`;
  tsconfig keeps `@/*` only | `npm run check:tests` -> ok; `git grep` for the
  removed names and aliases -> only a check-ui test fixture
- 2026-12-11 | W5 | W5a: React Native path: the Mobile app section of
  `tech/tech-stack.md` already says how to use `tokens.ts` (px strings through
  `parseFloat`, ms durations, line-height multipliers, easing arrays) and
  matches the generated file; no change | read against `src/styles/tokens.ts`
- 2026-12-11 | W5 | W5a: token and copy checks | `npm run tokens:check` -> exit
  0; `npm run check:ui` -> `check-ui: ok`
- 2026-12-11 | W5 | W5a: real path | `npm run build`, `next start -p 3123`,
  `curl /` -> 200; the HTML holds "Your project starts here", "Skip to main
  content", "Give a thumbs up", `<title>Project template</title>` and 3 `<svg>`
  (layers, thumbs-up, thumbs-down, `aria-hidden`); server stopped
- 2026-12-11 | W5 | W5a: final checks | `npm run verify` -> exit 1, 9 of 10
  pass; check:docs has 5 findings, none W5a's: `tests/e2e/README.md:8,9` (W5b),
  `.agents/skills/diagnosing-bugs/SKILL.md:35,64` and the ponytail
  `argument-hint` (W6b); coverage 98.75% statements, 95.12% branches; both
  privacy greps -> no output; `AGENTS.md` unchanged
- 2026-12-11 | W5 | W5a: added `src/modules/feedback/README.md` (what it does,
  public API, data, events, modules used) | `npm run check:docs` -> the same 5
  findings, none under `src/`; `npm run verify` -> 9 of 10 pass, check:docs as
  above
- 2026-12-11 | W5 | W5a fix round 1 (R12): barrel-file fixtures added to
  `eslint.config.test.ts` and run against the old config |
  `npx vitest run eslint.config.test.ts` -> 5 failed, 7 passed, for the right
  reasons: the shared-folder pattern rejected `@/env` and `@/components/Header`,
  and the 3 index files got no message
- 2026-12-11 | W5 | W5a: `eslint.config.js` gets a `no-restricted-syntax` block
  for index files; the two barrel import patterns and their fixtures are deleted
  | `npx vitest run eslint.config.test.ts` -> 12 passed; with the module
  `ignores` removed -> 1 failed (the module index fixture), restored -> 12
  passed; a real `src/lib/payments/index.ts` -> `npx eslint` reports
  `no-restricted-syntax` at 1:1, file deleted after
- 2026-12-11 | W5 | W5a: `tech/architecture.md` (Boundaries and their checks)
  and `docs/coding-standards.md` name both checks as they now are |
  `npm run lint` -> clean; `npm run verify` -> 9 of 10 pass, check:docs the same
  5 findings (`tests/e2e/README.md:8,9`; W6b's `diagnosing-bugs` 35 and 64,
  `ponytail` argument-hint); both privacy greps -> no output
- 2026-12-12 | W5 | W5b: `vitest.config.ts` splits the tests into two projects,
  `unit` and `integration`, and drops `passWithNoTests`; `test`, `test:watch`
  and `test:coverage` run `--project unit`, `test:integration` runs
  `--project integration` | `npm run test:integration` before the test existed
  -> exit 1, "No test files found"; `npm run test:coverage` -> 24 files, 448
  tests pass, coverage unchanged
- 2026-12-12 | W5 | W5b: added
  `tests/integration/feedback-analytics.integration.test.tsx`: `FeedbackPrompt`
  from `@/modules/feedback` with `STRINGS.feedback` and a real `createAnalytics`
  instance | `npm run test:integration` -> 1 file, 2 tests pass; with the
  consent check removed from `src/lib/analytics/analytics.ts` -> "sends
  feedback_sent only while the user consents" fails (3 events sent, 1 expected);
  file restored
- 2026-12-12 | W5 | W5b: added `@axe-core/playwright` ^4.14.1 (dev; axe-core
  dedupes from 4.12.0 to 4.14.1); `playwright.config.ts` runs Chromium only,
  uses `CHROME_PATH` when set, sets `forbidOnly` and 2 retries under `CI` and
  none locally, and starts `npm run build && npm run start -- --port 3100`;
  added `tests/e2e/home.spec.ts` (3 tests tagged `@smoke`) and
  `tests/e2e/axe.ts` | `npm run test:e2e:smoke` -> 3 passed, 21.6 s with the
  build, the thanks text shown after "Give a thumbs up";
  `npm audit --package-lock-only` before and after -> the same 22 packages (2
  critical, 10 high, 10 moderate), no new advisory
- 2026-12-12 | W5 | W5b: the axe gate bites | intro text in `page.tsx` set to
  `text-background-muted` -> 2 of 3 tests fail on `color-contrast`, naming the
  element; the header icon wrapped in an empty link -> all 3 fail, the two axe
  checks on `link-name` and the skip-link test on focus order; both reverted,
  nothing committed
- 2026-12-12 | W5 | W5b: without `CHROME_PATH` Playwright takes its own browser
  | `env -u CHROME_PATH npx playwright test --grep "skip link"` -> fails,
  "Executable doesn't exist" for `chromium_headless_shell-1223`, which this
  sandbox lacks; with `CHROME_PATH` -> passes
- 2026-12-12 | W5 | W5b: `FULL_CHECKS` in `scripts/verify.mjs` runs `test:e2e`
  without `--pass-with-no-tests`; its test now asserts no arguments |
  `npx vitest run scripts/verify.test.mjs` -> the new assertion fails (received
  `["--pass-with-no-tests"]`), then 15 pass
- 2026-12-12 | W5 | W5b: deleted `tests/README.md` and the README stubs in
  `tests/accessibility`, `tests/e2e`, `tests/integration` and `tests/unit`;
  `docs/testing.md`, `docs/naming.md` and `design/accessibility.md` describe the
  layout, the two Vitest projects and the axe helper | `npm run check:docs` -> 3
  findings, none W5b's (`tests/e2e/README.md:8,9` gone)
- 2026-12-12 | W5 | W5b: `.lighthouserc.json` asserts the four lab budgets as
  errors; `AGENTS.md` (Commands), `tech/performance.md`, the evidence of DoD
  item 8 and phase 3 of `docs/development-plan.md` no longer say `verify:full`
  runs Lighthouse; `docs/git-and-ci.md` (CI) lists the Lighthouse job |
  `git grep -n -i lighthouse -- ':!docs/plans/*' ':!docs/research/*'` -> every
  line true; `AGENTS.md` 145 lines, 7,445 bytes; `npm pack lighthouse@13`
  outside the repo, read and not installed -> 13.8.0 still has the
  `resource-summary` audit
- 2026-12-12 | W5 | W5b: removed the `test:a11y` and `ci:commit` scripts;
  `test:e2e:ui` gets a row in `docs/testing.md` (Commands) | `git grep` -> no
  caller of either outside `.github/workflows/ci.yml:270`, which still runs
  `npm run test:a11y` (W5c)
- 2026-12-12 | W5 | W5b: final checks | `npm run verify` -> 18.6 s, exit 1: 9 of
  10 pass, check:docs has W6b's 3 findings only (`diagnosing-bugs` 35 and 64,
  `ponytail` `argument-hint`); coverage 98.75% statements, 95.12% branches,
  98.56% functions, 98.95% lines; `npm run verify:full` -> 51.9 s, exit 1: 12 of
  13 pass (test:integration 1.3 s, test:e2e 17.8 s, build 13.5 s), the same 3
  findings; no server left on port 3100; both privacy greps -> no output
- 2026-12-12 | W5 | W5c: dependencies refreshed within current majors:
  `npm update`, vitest and `@vitest/coverage-v8` raised together to ^4.1.12, the
  `postcss` override raised to ^8.5.25; next 15.5.19 -> 15.5.29, postcss 8.5.15
  -> 8.5.35, sharp 0.34.5 -> 0.35.6, vite 8.0.16 -> 8.4.2, vitest 4.1.8 ->
  4.1.12, prettier 3.8.3 -> 3.10.2, knip 6.16.0 -> 6.55.0, typescript-eslint
  8.60.1 -> 8.75.0, react 19.2.7 -> 19.3.1; no major bump |
  `npm audit --audit-level=high` -> exit 0, "found 0 vulnerabilities" (before:
  22: 2 critical, 10 high, 10 moderate); `npm ci` -> exit 0
- 2026-12-12 | W5 | W5c: `ci.yml` rewritten: one job per check (secrets, audit,
  quality, unit and coverage, integration, dead code, smoke e2e with axe, build,
  docs check, workflow lint, lighthouse) on push to `main` and `staging`,
  `pull_request` and `workflow_dispatch`; `lint-workflows.yml` folded in; deploy
  and release workflows hardened; Dependabot grouped with a cooldown |
  `actionlint` 1.7.12 with shellcheck 0.9.0 -> no findings, exit 0
- 2026-12-12 | W5 | W5c: every action pinned to a commit SHA with its version in
  a comment | `grep -rn 'uses:' .github/workflows | grep -vE '@[0-9a-f]{40}'` ->
  no output (34 `uses:` lines)
- 2026-12-12 | W5 | W5c: CI jobs replayed in fresh clones (`CI=true`, no global
  git config, no `node_modules`, `.next` or `next-env.d.ts`; quality in a full
  clone, the rest at depth 1) | secrets, audit and docs check before `npm ci` ->
  ok, 0 vulnerabilities, W6b's 3 findings; lint, typecheck, format:check,
  check:ui, tokens:check, test:coverage (448 tests), test:integration, deadcode,
  build, test:e2e:smoke (3 passed) -> exit 0 each
- 2026-12-12 | W5 | W5c: the quality job's base-of-change step, run with each
  event | pull_request, push with a valid `before`, with zeros, with an unknown
  SHA, after a force push (scratch repo) and workflow_dispatch -> the expected
  base each time; check:tests and check-commit-msg over `origin/main..HEAD` (93
  commits) and `origin/staging..HEAD` (89) -> ok
- 2026-12-12 | W5 | W5c: `.github/dependabot.yml` checked | validated against
  SchemaStore's dependabot-2.0 schema with jsonschema -> 0 errors; every option
  read in GitHub's Dependabot options reference
- 2026-12-12 | W5 | W5c: docs match the workflows: `docs/git-and-ci.md` (CI,
  Dependabot), `infra/README.md` (Deploys), `docs/start-a-new-project.md`
  (require CI; step 6, remove the demo), `docs/testing.md` (stop `npm run dev`),
  `tech/security.md` and `tech/tech-stack.md` (Dependabot) |
  `npm run check:docs` -> W6b's 3 findings only
- 2026-12-12 | W5 | W5c: Lighthouse not run locally |
  `npx @lhci/cli@0.17.0 autorun` in a scratch clone -> refused by the session's
  permission check; the lighthouse job runs in CI only
- 2026-12-12 | W5 | W5c: final checks | `npm ci` -> exit 0;
  `npm audit --audit-level=high` -> exit 0; `npm run verify` -> 18 s, exit 1, 9
  of 10 pass (check:docs: W6b's 3); `npm run verify:full` -> 50 s, exit 1, 12 of
  13 pass (the same 3); both privacy greps -> no output
- 2026-12-12 | W6 | W6a: `deslop` skill (original, MIT): patterns in prose, code
  and copy, what is not slop, steps, a code and a prose example; copy rules
  linked to `product/voice-and-tone.md`, no banned phrase repeated |
  `npm run check:docs` -> W6b's 3 findings only; description 382 characters,
  body 146 lines (commit 5612072)
- 2026-12-12 | W6 | W6a: `context-budget` skill (original, MIT), written from
  plan section 7 and `docs/context-and-memory.md` only | `npm run check:docs` ->
  W6b's 3 findings only; description 377 characters, body 79 lines (0851110)
- 2026-12-12 | W6 | W6a: `repo-memory` skill (original, MIT): what goes where,
  session start, during, end, stopping mid-task; entry formats linked, none
  invented | `npm run check:docs` -> W6b's 3 findings only; description 327
  characters, body 90 lines (8d84dd8)
- 2026-12-12 | W6 | W6a: `plan-a-change` skill (original, MIT): when a plan is
  needed, how to fill the format in `docs/plans/README.md`, approval, working it
  task by task | `npm run check:docs` -> W6b's 3 findings only; description 375
  characters, body 88 lines (0326c8d)
- 2026-12-12 | W6 | W6a: `independent-review` skill (original, MIT): setup, a
  prompt to paste, the finding format, acting on and recording findings; the
  security question linked to `tech/security.md` (Review) | `npm run check:docs`
  -> W6b's 3 findings only; description 358 characters, body 96 lines (6987ccf,
  6d74dab)
- 2026-12-12 | W6 | W6a: `docs/workflow.md` names `repo-memory` (session loop,
  change loop step 8) and `context-budget` (session loop) | grep of the three
  workflow files -> `deslop` and `independent-review` in `docs/workflow.md` and
  `docs/definition-of-done.md`, `plan-a-change`, `repo-memory` and
  `context-budget` in `docs/workflow.md` (2ad70e1)
- 2026-12-12 | W6 | W6a: final checks | `npm run verify` -> exit 1, 9 of 10 pass
  (check:docs: W6b's 3); the five frontmatters parsed by js-yaml and yaml ->
  same values as check-docs; listing budget 4,981 of 8,000 characters over 13
  skills; both privacy greps -> no output
- 2026-12-12 | W6 | W6b1: check-docs reads a backticked path in a file under
  `.agents/skills/<name>/` from the repo root or from the skill's folder, and
  the fix text names both; four tests in `scripts/check-docs.test.mjs` (0dbef31)
  | red run -> 2 of the 4 new tests fail for the right reason: the skill-folder
  case gets two `path` findings (`SKILL.md:7`, `references/guide.md:3`), the
  neither-place case gets the root-only fix text; the root and other-files cases
  pass before and after, as guards; green run -> 4 passed, both check-docs test
  files 123 passed; `npm run check:docs` -> 1 finding (ponytail)
- 2026-12-12 | W6 | W6b1: ponytail's `argument-hint` moved under `metadata`
  (cec8c3c) | `npm run check:docs` -> `check-docs: ok`; yaml and js-yaml
  (already in node_modules) read `metadata` as a map of strings
- 2026-12-12 | W6 | W6b1: `tdd`, `diagnosing-bugs` and
  `codebase-design/DESIGN-IT-TWICE.md` read the Project terms in
  `docs/glossary.md` (8bcad16); `tdd` sends refactoring to `independent-review`
  (1eca8d2) | `grep -rn GLOSSARY .agents` -> no output; `npm run check:docs` ->
  ok
- 2026-12-12 | W6 | W6b1: `ux-writing`: description 811 -> 395 characters,
  ChatGPT note dropped, the voice-chart line and the Resources list point at
  `product/voice-and-tone.md` and `design/accessibility.md` (a146114);
  `orwell-writing`: description 447 -> 390 characters (a34bc5c) | grep for
  `references/`, `templates/`, `examples/`, Figma and ChatGPT in `ux-writing` ->
  no output; `npm run check:docs` -> ok
- 2026-12-12 | W6 | W6b1: `.prettierignore` excludes `.agents/skills/*/`, with a
  comment that says why (998d42b); `THIRD_PARTY_NOTICES.md` names the five
  modified third-party skills (3faff07) | `npx prettier --file-info` -> every
  skill file ignored, `.agents/skills/README.md` not;
  `git diff --quiet de6f92c HEAD` per skill folder -> ponytail, tdd,
  diagnosing-bugs, codebase-design and ux-writing modified, grilling and
  frontend-design unchanged
- 2026-12-12 | W6 | W6b1: final checks | `npm run verify` ->
  `verify: ok (10 checks)`, exit 0; `npm run check:docs` -> `check-docs: ok`;
  unit tests -> 452 passed in 24 files; listing budget 4,508 of 8,000 characters
  over 13 skills, every description at most 400; both privacy greps -> no output
- 2026-12-12 | W6 | W6b2: original skill `product-definition` (7d9afb6): the
  `product/` templates in the order `product/README.md` gives, numbered
  questions with a recommended answer each, the product gate, the sign-off
  marker last; description 397 characters, body 100 lines | `npm run check:docs`
  -> `check-docs: ok`
- 2026-12-12 | W6 | W6b2: original skill `design-system` (92e05ce): the token
  pipeline, a colour added end to end, icons, copy, components, and the fix for
  each failing check; description 365 characters, body 125 lines | in a scratch
  copy the example colour builds to `--color-accent-default` and a raw hex
  semantic colour fails `token-value`; `npm run check:docs` -> ok
- 2026-12-12 | W6 | W6b2: original skill `accessibility` (f07fcd0): WCAG 2.2 AA
  while building, a smoke spec with axe per critical journey, the checks axe
  cannot do; description 379 characters, body 101 lines | `npm run check:docs`
  -> ok
- 2026-12-12 | W6 | W6b2: original skill `analytics-tracking` (1edd9fd): add,
  rename or remove an event, from its metric to the code that sends it, tested
  with and without consent; description 390 characters, body 105 lines | in a
  scratch copy a name missing from `ANALYTICS_EVENT_NAMES` fails
  `npm run typecheck` (TS2344); `npm run check:docs` -> ok
- 2026-12-12 | W6 | W6b2: `docs/workflow.md` names `product-definition` (Unclear
  requests), `diagnosing-bugs` (change loop, step 2), and `design-system`,
  `accessibility`, `ux-writing`, `frontend-design`, `analytics-tracking`,
  `codebase-design` and `orwell-writing` (step 3) (bf9c4d4) | grep of
  `docs/workflow.md` and `docs/definition-of-done.md` -> all 17 skills named;
  `npm run check:docs` -> ok
- 2026-12-12 | W6 | W6b2: `.agents/skills/README.md`: the 17 skills with
  purpose, source, licence and local changes, the refresh steps, the
  `.claude/skills` link and the unchecked double listing in Copilot and Cursor;
  `THIRD_PARTY_NOTICES.md` points to it (05b46f9) | `npm run check:docs` -> ok;
  with a missing path added to the README for one run -> 1 `path` finding, so
  the README is checked; `prettier --check` -> ok
- 2026-12-12 | W6 | W6b2: final checks | `ls .agents/skills` -> the 17 skills of
  section 6 and `README.md`; listing budget 6,259 of 8,000 characters over 17
  skills, every description at most 400 (the four new ones 397, 365, 379 and
  390); js-yaml and yaml read the four new frontmatters alike;
  `npm run check:docs` -> `check-docs: ok`; `npm run verify` ->
  `verify: ok (10 checks)`, exit 0; both privacy greps -> no output
- 2026-12-12 | W7a | Clean install: removed `node_modules` and every other
  ignored output (`.next`, `coverage`, `test-results`, `next-env.d.ts`,
  `tsconfig.tsbuildinfo`, `.husky/_`), then `npm ci` | `npm ci` -> exit 0, 418
  packages added, 0 vulnerabilities, Husky hooks recreated
- 2026-12-12 | W7a | Fast gates on the clean install | `npm run verify` ->
  `verify: ok (10 checks)`, exit 0
- 2026-12-12 | W7a | Full gates on the clean install, Chrome from `CHROME_PATH`
  | `npm run verify:full` -> `verify: ok (13 checks)`, exit 0; coverage lines
  98.96%, branches 95.13%, functions 98.57%, statements 98.76%; nothing failed,
  so nothing to fix
- 2026-12-12 | W7a | AC-6: one fresh Claude Code session (CLI 2.1.346), started
  from the repo root, lists the 17 project skills through `.claude/skills`;
  layout unchanged |
  `env -i HOME=/root PATH="$PATH" SHELL=/bin/bash TERM=dumb LANG=C.UTF-8 HTTPS_PROXY="$HTTPS_PROXY" https_proxy="$https_proxy" NO_PROXY="$NO_PROXY" no_proxy="$no_proxy" NODE_EXTRA_CA_CERTS="$NODE_EXTRA_CA_CERTS" SSL_CERT_FILE="$SSL_CERT_FILE"`
  `claude -p --max-turns 2 --strict-mcp-config --tools "" --no-session-persistence --output-format stream-json --verbose --debug-file <scratchpad>/w7a-claude-debug.log "List the name of every skill you can use in this session, one per line, exactly as written, and nothing else."`
  -> exit 0; init event: `tools` [], `mcp_servers` [], 39 skills, none with a
  `plugin:` prefix; all 17 project skills are in `skills` and in
  `slash_commands`, the same names as `ls .agents/skills`: accessibility,
  analytics-tracking, codebase-design, context-budget, design-system, deslop,
  diagnosing-bugs, frontend-design, grilling, independent-review,
  orwell-writing, plan-a-change, ponytail, product-definition, repo-memory, tdd,
  ux-writing; the other 22 are one user-level skill and 21 that ship with the
  CLI; debug log: `project=[<repo>/.claude/skills]` and
  `Loaded 18 unique skills (18 unconditional, 0 conditional, managed: 0, user: 1, project: 17, additional: 0, legacy commands: 0)`;
  the model's reply named no skill: with no tools it wrote tool calls as text
- 2026-12-12 | W7a | AC-8: the research doc since the seed commit |
  `git diff --word-diff=porcelain de6f92c -- docs/research/` -> 4 changed words,
  each a skill folder path losing its backticks (5a18a90, W4); the other 321
  changes are line breaks only (Prettier rewraps in f428395, W0, and 5a18a90);
  no claim text added, removed or changed
- 2026-12-12 | W7a | Evidence table for AC-1 to AC-11 handed to the
  orchestrator, outside the repo; open: the AC-2 consistency passes (W7), the
  AC-9 quiz and the final owner-terms grep (W8), AC-10 CI on `main` and
  `staging` (W9) | `npm run check:docs` -> `check-docs: ok`; both privacy greps
  -> no output

- 2026-12-12 | W7 | Fix 1a, finding 13, test first: the check-tests fixtures
  name `origin/staging` as the default base, a new test checks that a branch
  from `staging` does not inherit a test deletion merged there, and the base-ref
  fix says `git fetch origin staging` |
  `npx vitest run --project unit scripts/check-tests.test.mjs scripts/check-tests.edge.test.mjs`
  -> red: 37 failed, 10 passed (base-ref on `origin/main`; the new test got a
  deleted-test finding); after `DEFAULT_BASE = "origin/staging"` -> 47 passed;
  `npm run check:tests` -> `check-tests: ok` (15dad82)
- 2026-12-12 | W7 | Fix 1a, O1, test first: a fixture for
  `src/modules/feedback/sub/index.ts`, then the barrel message starts "No barrel
  files" | `npx vitest run --project unit eslint.config.test.ts` -> red: 1
  failed (message began "Shared folders"), then 13 passed (9809b6d)
- 2026-12-12 | W7 | Fix 1a, DoD (5-12): item 13 retitled "Committed; pushed only
  when told." in all three files in one commit; items 1, 2, 5, 8, 9, 10 and 13
  and the PR template's items 5, 9, 11 match the rulings | `npm run check:docs`
  -> `check-docs: ok` (781cbed)
- 2026-12-12 | W7 | Fix 1a, process (1, 2, 31, 49, 51, 52, O6): each slice goes
  through its pull request into `staging` when the user says so, phase 3
  verifies `staging`, phase 4 signs it off, phase 5 promotes `main`; phases 2 to
  5 list artifacts; the push rule covers pull requests and tags and four docs
  point to it; change loop 7 memory, 8 commit, 9 report (`plan-a-change` cites
  steps 5 to 9) | `npm run check:docs` -> `check-docs: ok` (123664f)
- 2026-12-12 | W7 | Fix 1a, config (14, 15, 48, O1): CI header, CODEOWNERS,
  pre-commit comment, barrel message | `actionlint` -> exit 0, no output;
  `npx eslint --max-warnings 0 eslint.config.js eslint.config.test.ts` -> exit 0
  (9809b6d)
- 2026-12-12 | W7 | Fix 1a, terms, paths and index (3, 4, 16, 18, 19, 20, 25,
  40, 43, 44, 46, 47, 50, R18, O2): flow examples renamed to `core-task.md` and
  `onboarding.md` | `npm run check:docs` -> `check-docs: ok` (cd2aa7b)
- 2026-12-12 | W7 | fixed 34 of the 34 findings ruled to fix agent 1a from
  consistency pass 1 and the orchestrator (1-16, 18-20, 25, 31, 40, 43, 44,
  46-52, O1, O2, O6), plus the R18 line; fix agent 1b has the rest of the 52 |
  `npm run verify` -> `verify: ok (10 checks)`, exit 0; `AGENTS.md` 150 lines,
  7,800 bytes, with `CLAUDE.md` 8,293 bytes; both privacy greps -> no output
- 2026-12-12 | W7 | fixed 18 of the 23 findings ruled to fix agent 1b from
  consistency pass 1 (7, 17, 21-24, 27 for `tdd`, 28-30, 32, 34, 35, 37-39, 45,
  49), plus O3-O5, H1-H3 and the R18 line in `.agents/skills/README.md`; 26, 33,
  36, 41, 42 and 27 for `grilling` rejected as ruled (e42cc71, b87d82e, 9c66ca9,
  49fc851) | `npm run verify` -> `verify: ok (10 checks)`, exit 0; every skill
  description at most 400 characters, listing budget 6,318 of 8,000;
  `frontend-design/`, `grilling/`, `tdd/mocking.md` and `tdd/tests.md` identical
  to de6f92c; both privacy greps -> no output
- 2026-12-12 | W7 | Fix 2, test first (33): a test that each gitleaks finding's
  advice asks for the user's yes, names `.gitleaksignore` at the repository root
  and asks for the reason in the commit message; then the advice in
  `scripts/gitleaks-local.mjs` and `tech/security.md` |
  `npx vitest run --project unit scripts/gitleaks-local.test.mjs` -> red: 1
  failed, 14 passed (the advice lacked "show the user this finding"), then 15
  passed; `npm run gitleaks` -> `gitleaks-local: ok` (2abfaa4)
- 2026-12-12 | W7 | Fix 2, JSON-LD (31): `tech/seo.md` shows the six-character
  JSON escape for `<`; agent tool input can turn that escape into `<`, so the
  bytes were checked | `od -c` on the line, then a grep for the six characters
  -> 1 match (ec06b55)
- 2026-12-12 | W7 | Fix 2, skills (12, 14, 17, 18, 21): the `ux-writing`
  description is one line of 390 characters; the local-changes cells for
  `ponytail` and `ux-writing` and the `frontend-design` purpose updated; the
  `diagnosing-bugs` cell already covered its edit | `npm run check:docs` ->
  `check-docs: ok`; `frontend-design/`, `grilling/`, `tdd/mocking.md` and
  `tdd/tests.md` identical to de6f92c (3298ecd)
- 2026-12-12 | W7 | Fix 2, O8: the Claude Code bullet in `docs/agent-tools.md`
  links issue 31005, as the research note does | `npm run check:docs` ->
  `check-docs: ok` (4069cfd)
- 2026-12-12 | W7 | fixed 29 of the 39 findings ruled for fix round 2, from
  consistency pass 2 (1-37) and the orchestrator (O7, O8): O7, O8, 1-5, 8-12,
  14, 17, 18, the `ux-writing` part of 21, 22, 24, 26, 28, 29, 31, 33-35 and 37,
  plus docs notes for 7, 30 and 32, whose workflow parts go to the owner with
  36; 6, 13, 15, 16, 19, 20, 23, 25, 27 and the `orwell-writing` part of 21
  rejected as ruled (2094463, cbe2a27, 3298ecd, 4ab6c7f, 4176c1f, 2abfaa4,
  ec06b55, 8882f48, 4069cfd) | `npm run verify` -> `verify: ok (10 checks)`,
  exit 0; `AGENTS.md` 150 lines, 7,822 bytes, with `CLAUDE.md` 8,315 bytes; both
  privacy greps -> no output
- 2026-12-12 | W7 | Fix 3a, D1 with S1, S2 and S3 (a, b), test first:
  check-tests also excuses a deleted test when every `@/modules/<name>` its base
  version imports is gone, and excuses a colocated test only with a deleted code
  file of its name; a test renamed to a non-test name counts as deleted;
  `.skip`, `.only`, `.todo` and `.fixme` count anywhere in a test chain, and so
  do `.fails`, `.fail`, `.skipIf` or `.runIf` with a constant, and the
  test-context `skip()`; the message says what the check saw and the fix says
  what passes; `docs/testing.md`, `docs/guardrails.md` (S4),
  `docs/start-a-new-project.md` step 6, `DEEPENING.md` with its README cell, and
  `scripts/README.md` follow |
  `npx vitest run --project unit scripts/check-tests.test.mjs` -> red: 16
  failed, 41 passed (no finding for the 12 new spellings and the two S3 cases, a
  finding for the demo removal, the old message), then 57 passed; the demo
  removal replayed in a clone -> `check-tests: ok`, where the old script gave
  `deleted-test`, exit 1 (aec1fea)
- 2026-12-12 | W7 | Fix 3a, S6, S8, S9, S10, S11, S12 (a) and D8, test first:
  check-docs reads only the Markdown files git lists; it reports a skills folder
  without `SKILL.md`, a Skills list in `AGENTS.md` that names a missing skill or
  leaves one out, frontmatter it cannot read (a stray line, a duplicate key, an
  open quote, a colon in a plain value), a pointer file that uses `always`,
  `should`, `only`, `required`, `do not` or `don't`, a backticked path that
  leaves the repository, and home-folder paths in plan files;
  `.agents/skills/README.md` says how a skill's paths are read |
  `npx vitest run --project unit scripts/check-docs.test.mjs scripts/check-docs.edge.test.mjs`
  -> red: 23 failed, 126 passed, then 149 passed; `npm run check:docs` ->
  `check-docs: ok`, so the 17 skills, the three pointer files and this plan's
  placeholder paths pass (539f27a)
- 2026-12-12 | W7 | Fix 3a, S13 and S14, test first: check-commit-msg exempts
  only the merge and revert subjects git and GitHub write, rejects a `--range`
  that starts with `-` or has an empty side of `..` or `...`, and passes
  `--end-of-options` to git |
  `npx vitest run --project unit scripts/check-commit-msg.test.mjs` -> red: 9
  failed, 58 passed, then 67 passed;
  `node scripts/check-commit-msg.mjs --range origin/staging..HEAD` ->
  `check-commit-msg: ok` (b691a9a)
- 2026-12-12 | W7 | Fix 3a, S15: knip checks `scripts/`; ten exports used only
  in their own file lose `export`: the reviewer's seven, among them
  `bannedPhrases` in `scripts/check-ui.mjs` (the only change to that file), and
  three that knip then reported | `npm run deadcode` -> exit 0, no new ignore
  (82c6c16; `readSkill` in 539f27a)
- 2026-12-12 | W7 | Fix 3a, S16: a test for a gitleaks run that exits 1 with no
  output | `npx vitest run --project unit scripts/gitleaks-local.test.mjs` -> 16
  passed; with the condition cut to `stderr === ""` -> 1 failed
  (`expected +0 to be 2`), then the code restored byte for byte (8e85c2b)
- 2026-12-12 | W7 | fixed 16 of the 16 findings ruled for fix round 3a, from the
  fresh review: D1 with S1, S2, S3 (a, b), S4 (docs only), S6, S8, S9
  (containment), S10, S11, S12 (a), S13, S14, S15, S16 and D8; S3 (c) goes to
  the owner with A7; the S1 allowlist, the wider S9 rule and S12 (b) rejected as
  ruled (aec1fea, 539f27a, b691a9a, 82c6c16, 8e85c2b) | `npm run verify` ->
  `verify: ok (10 checks)`, exit 0; `npm run check:tests -- --base 7a583c4` ->
  `check-tests: ok`; both privacy greps -> no output
- 2026-12-12 | W7 | Fix 3a follow-up, test first: (a) a module moved with
  `git mv` stays, so deleting its test is reported, and the deleted-test text,
  `docs/testing.md` and `docs/start-a-new-project.md` step 6 say so; (b)
  check-tests and check-docs resolve the checkout's top folder first, so a
  subfolder gives the same findings; (c) check-commit-msg also exempts
  `Merge branches '…' and '…'`, `Merge commit '<sha>'` and `Reapply "…"` |
  `npx vitest run --project unit scripts/check-tests.test.mjs scripts/check-docs.test.mjs scripts/check-commit-msg.test.mjs`
  on the 5c1194d code -> red: 9 failed, 254 passed (no finding for the renamed
  module, the old text, a subfolder result unlike the top folder's, the five new
  subjects flagged), then `npx vitest run --project unit scripts/` -> 490
  passed; replayed in a clone: the rename -> `deleted-test`, exit 1, where the
  old script gave ok; the demo removal -> `check-tests: ok`; from `src/` -> the
  same finding as from the top; `npm run verify` -> `verify: ok (10 checks)`
  (56041f0, 12641f8, a08a84d)
- 2026-12-12 | W7 | Fix 3b, A1, A4 and S5 (5), test first: the module rule also
  rejects a relative path into another module's file, from `src/app`, another
  module or a test, and in a module a relative path that leaves it; `import()`
  and `next/dynamic` get the same patterns through `no-restricted-syntax`; a
  non-zero number for a length in an inline JSX `style` is reported; the barrel,
  `import()` and style selectors all fire on index and `.tsx` files |
  `npx vitest run --project unit eslint.config.test.ts` -> red: 28 failed, 28
  passed (no message where one was expected; 1 message instead of 2 on the index
  files), then 56 passed; `npm run lint` -> exit 0, no `eslint-disable`, no new
  ignore (4f495ac)
- 2026-12-12 | W7 | Fix 3b, S5 (1 to 4), test first: check:ui also scans `.js`,
  `.jsx`, `.mjs`, `.cjs`, `.mts` and `.cts` files in `src/`, and reports a named
  colour in a colour property or a Tailwind arbitrary value, lengths in pt, pc,
  cm, mm, in and Q, a `fontFamily` array and a `--font-<name>` font stack; the
  scan-scope test changes with the ruling (T) |
  `npx vitest run --project unit scripts/check-ui.test.mjs scripts/check-ui.edge.test.mjs`
  -> red: 37 failed, 63 passed (no finding where one was expected; the scan
  found only `src/lib/raw.ts`), then 100 passed; the TypeScript union test ->
  red: 1 failed, then 102 passed; `npm run check:ui` -> `check-ui: ok`, with no
  template file changed and no exemption added (ed4482c)
- 2026-12-12 | W7 | Fix 3b, A6, S7 and S17: `.gitattributes` keeps text files LF
  (`* text=auto eol=lf`); CODEOWNERS gives ten root check configs to
  `@your-org/team-lead`; the CI step that runs check:tests is named "Check that
  no test was weakened" | `git add --renormalize .` then `git status --short` ->
  only `.gitattributes`, `.github/CODEOWNERS` and `.github/workflows/ci.yml`;
  `git ls-files --eol` -> 197 files `i/lf w/lf`;
  `git diff 9e31087 -- .github/workflows` -> the step name only (0a753bc)
- 2026-12-12 | W7 | Fix 3b, D2, D3, D4, D6 and D7: a phase's gate closes when
  its branch is merged into `staging` (development-plan, the phase 1 gate,
  product-definition Finish, change loop step 10, plan-a-change); phase 0 runs
  on one branch without a plan file, with DoD items 4, 5, 7, 9 and 11 to 14; a
  new palette or typeface needs the user's yes; tdd asks only about a seam
  nothing names; a new event also goes into `ANALYTICS_EVENT_NAMES` |
  `npm run check:docs` -> `check-docs: ok`;
  `git diff --stat de6f92c -- .agents/skills/frontend-design/ .agents/skills/grilling/ .agents/skills/tdd/mocking.md .agents/skills/tdd/tests.md`
  -> no output (deedc9d)
- 2026-12-12 | W7 | fixed 11 of the 11 findings ruled for fix round 3b: A1, A4,
  A6, S5 (1 to 5), S7, S17, D2, D3, D4, D6 and D7; A5 rejected as ruled; D5, A2,
  A3, A7, the S4 case count, S5 style objects outside JSX, the S7 Windows test
  suite and Lighthouse in verify:full go to the owner | `npm run verify` ->
  `verify: ok (10 checks)`; `npm run verify:full` -> `verify: ok (13 checks)`;
  `npm run check:tests -- --base 9e31087` -> `check-tests: ok`; both privacy
  greps -> no output
- 2026-12-12 | W7 | Fix 3b follow-up, test first: (a) the pattern for a path
  that leaves a module allows any number of `./` before each `../`, for import
  declarations and `import()`; (b) `src/content/strings.ts` is exempt from the
  raw-colour, raw-length and raw-font rules and keeps the banned-phrase rule;
  the check-ui header, `scripts/README.md`, `docs/coding-standards.md` and
  `design/design-system.md` say so |
  `npx vitest run --project unit eslint.config.test.ts` on the 0d56273 config ->
  red: 4 failed, 60 passed (no message for `./../feedback/FeedbackPrompt` at
  depth 1 or `.././../feedback/x` at depth 2), then 64 passed;
  `npx vitest run --project unit scripts/check-ui.test.mjs` -> red: 2 failed, 89
  passed (4 raw-value findings in copy; a `raw-px` beside the banned phrase),
  then 105 passed with the edge file; the `src/content/` guard with the
  exemption widened to the folder -> 1 failed, then the file restored byte for
  byte; `npm run verify` -> `verify: ok (10 checks)` (25b701f, 61125db)
- 2026-12-12 | W7 | Summary: W7a ran the gates on a clean install and filled the
  AC-1 to AC-11 evidence table; two fresh-agent consistency passes found 52 and
  then 37 issues (plus orchestrator items O1 to O8); a fresh review by three
  reviewers (check scripts; app, configs and CI; docs and skills) found 0
  critical, 11 important and 21 minor; the orchestrator ruled on each finding,
  and rounds 1a, 1b, 2, 3a and 3b fixed them test first, with a follow-up after
  3a and 3b; items for the owner are in the Decision log | see the round lines
  above
- 2026-12-12 | W7 | Scoped re-review of the fresh-review fixes (7a583c4 to
  458257b) by a fresh reviewer: 31 of 31 findings and follow-up requirements
  addressed; no new critical or important problem; one new minor problem goes to
  the owner: the `check:tests` pattern for a bare `skip(` call also matches
  inside a string, so a test title such as "skip (and resume)" is reported |
  read-only review of the fix diff; the pattern confirmed with `node -e` on that
  title -> 1 match
- 2026-12-12 | W7 | Gates at 458257b | `npm run verify` ->
  `verify: ok (10 checks)`; `npm run verify:full` -> `verify: ok (13 checks)`,
  exit 0
- 2026-12-12 | W8 | Starting: record W7, remove this plan, then the onboarding
  quiz and the owner-terms grep | -

## Decision log

One line per assumption or choice made without the owner: date, wave, decision,
reason.

- 2026-12-11 | W0 | R1 Working branch is the session branch
  `claude/gifted-goldberg-f8w1kt`, fast-forwarded to
  `origin/feat/agentic-template` (de6f92c); pushed at green points only;
  `feat/agentic-template` itself is not pushed | the cloud brief does not
  authorise pushing it
- 2026-12-11 | W0 | R2 pre-commit = lint-staged + typecheck only; pre-push =
  `ci:push` after W0, `npm run verify` after W2 | W1 must be able to commit red
  tests
- 2026-12-11 | W0 | R3 After W2 wires the new checks into verify and pre-push,
  the repo fails them until W3-W6 clear the to-do list; the branch is not pushed
  until the pre-push hook passes | the new checks run on the whole repo
- 2026-12-11 | W0 | R4 The orchestrator re-runs each wave's checks; independent
  review happens where the plan puts it (W7 consistency passes and fresh
  reviewer, W8 quiz), not after every wave | keeps review cost bounded
- 2026-12-11 | W0 | R5 W8 commits its last progress-log lines before the commit
  that deletes the plan; W9 evidence goes to the final report | the plan file is
  deleted in W8
- 2026-12-11 | W0 | R6 Commits carry two attribution trailers (Co-Authored-By,
  Claude-Session); `check-commit-msg` must accept git trailers | session
  attribution rule
- 2026-12-11 | W0 | `ci:push` = `npm run lint && npm run typecheck && npm test`;
  `ci:template` = `npm run ci:push`; `ci:verify-template` removed | orchestrator
  ruling 1
- 2026-12-11 | W0 | `engines.node` set to `>=22`; `.nvmrc` holds `22` | matches
  Node 22 in CI and the sandbox
- 2026-12-11 | W0 | Test files (`*.test.*`, `*.spec.*`, `tests/**`) are exempt
  from `max-lines` and `max-lines-per-function` only; `complexity`, `max-depth`,
  `max-params` apply to them | plan section 4 exempts test files from the
  function-size rule only
- 2026-12-11 | W0 | Size limits count code lines (`skipBlankLines`,
  `skipComments`) | blank lines and comments add no reading cost
- 2026-12-11 | W0 | Plain-JS files (`*.js`, `*.mjs`, both config files) are
  linted without type-aware rules and with a short Node globals list in
  `eslint.config.js` | they are outside `tsconfig.json`; the `globals` package
  would be a new dependency
- 2026-12-11 | W0 | `console.log` in scripts replaced by `process.stdout.write`,
  `no-console` left as is | no rule disabled
- 2026-12-11 | W0 | `ci.yml`: removed `detect-phase` and `template-verify` jobs,
  every `is_full_gate` condition and the `skipped` allowance for jobs only
  skipped by `.template-ci`; `build` needs `quality` and `coverage-gate` |
  brief: delete every `.template-ci` branch
- 2026-12-11 | W0 | Ran `prettier --write` on the seeded `.agents/skills`,
  `docs/research`, `THIRD_PARTY_NOTICES.md` and this plan | `format:check`
  failed on them; formatting only
- 2026-12-11 | W0 | Vendored skills are excluded from Prettier
  (`.prettierignore`) so they stay byte-identical to their pinned upstream
  commits | re-wrapping makes upstream drift checks noisy and modifies
  Apache-2.0 files
- 2026-12-11 | W1 | Vitest `include` lists `{src,scripts}/**` and
  `tests/{unit,integration,accessibility}/**` test files, so `tests/e2e` stays
  with Playwright; every `scripts/*.test.mjs` starts with
  `// @vitest-environment node` | Vitest 4 has no `environmentMatchGlobs`, and
  `projects` would restructure the config W2 edits for coverage
- 2026-12-11 | W1 | Shared CLI contract of the five checks: `main(argv, io)`
  returns a promise of the exit code; `io` is `{ cwd, env, stdout, stderr }`
  (streams need only `write`); findings and the summary go to stdout; a usage
  error writes text containing `usage` to stderr and returns 2; the summary is
  `<check>: ok` or `<check>: <n> finding(s)`, `<check>` being the script's
  basename; finding paths are root-relative with `/`, lines 1-based; `main`
  reads variables from `io.env`, never `process.env` | tests call `main`
  in-process for coverage and also spawn the CLI
- 2026-12-11 | W1 | Tests import each script statically, so the red failure is
  `Cannot find module` at load; temp trees, temp git repos (no `GIT_*` or
  `CHECK_*` variables, no user or system git config) and CLI runs live in
  `scripts/test-support.mjs` | the brief's expected red failure; git hooks
  export `GIT_INDEX_FILE`, and user config may sign commits
- 2026-12-11 | W1 | check-docs API: `checkDocs({ root, gate })`, where
  `gate: 'product'` turns on rule 10; `main` accepts only `--gate=product`. Rule
  ids: entry-size, pointer, path, npm-script, link, skill, skill-budget,
  skill-link, naming, dod, home-path, phase-0 | one id per interfaces.md rule,
  the skills rule split in three
- 2026-12-11 | W1 | check-docs readings: a missing input is reported by the rule
  that needs it; the combined size finding is filed under `AGENTS.md`, the
  budget finding under `.agents/skills`; `context.fileName` may be a string or
  an array; invalid JSON, or a SKILL.md without frontmatter, gives one finding
  and nothing more for that file; `.` and `..` are not top-level names, so `./x`
  and `../x` targets are left to the link rule; `@/` is mapped before the
  first-segment test; `npm run <placeholder>` is ignored; home paths count
  inside code blocks too, `/home/<name>` placeholders do not; symlinks are not
  followed, so nothing is reported twice through `.claude/skills`; the tests
  stay neutral on ponytail's `argument-hint` (W6) | closest reading of
  interfaces.md
- 2026-12-11 | W1 | check-docs dod: the PR template may be
  `pull_request_template.md` or `PULL_REQUEST_TEMPLATE.md` (if both are missing,
  the finding names the lower-case file); the list is the first list in the
  heading's section, which ends at the next heading of the same or higher level;
  only top-level items count; at most one finding per file: missing file,
  heading or list, wrong count, else the first differing position (1-based)
  against `docs/definition-of-done.md` (else the first file with 14 items) |
  today's template is upper-case; one finding per file keeps the report readable
- 2026-12-11 | W1 | check-tests API:
  `checkTests({ root, base = 'origin/main' })`; `main` takes `--base <ref>`,
  else `io.env.CHECK_TESTS_BASE`, else `origin/main`. Rule ids: deleted-test,
  skip-or-focus, coverage-threshold, base-ref | interfaces.md rule order and
  base precedence
- 2026-12-11 | W1 | check-tests readings: deleted-test compares merge-base(base,
  HEAD) with the working tree, with git rename detection, and excuses a test
  only when its source existed at the merge-base and is gone now;
  coverage-threshold compares HEAD with the merge-base and gives the line at
  HEAD; skip-or-focus scans only JS and TS test files (js, jsx, ts, tsx, mjs,
  cjs, mts, cts; untracked ones too), matches calls on word boundaries and still
  runs when the base ref is missing; the base-ref finding's file is the ref |
  Markdown under `tests/` may name the calls; `process.exit(` must not read as
  `xit(`
- 2026-12-11 | W1 | check-ui API: `checkUi({ root })`. Rule ids: raw-color,
  raw-px, raw-font, banned-phrase | interfaces.md rule 1 split by value kind, so
  a finding says what to replace
- 2026-12-11 | W1 | check-ui readings: colour functions match on word boundaries
  (`oklab(` is one finding, `setColor(` none); `font-family: var(...)` and a
  `fontFamily` value that is not a string literal pass, only literal stacks are
  findings; a missing `src/content/strings.ts`, voice file or
  `## Banned phrases` heading is a banned-phrase finding on that file; only
  `src/` is scanned | interfaces.md rule 1 names `src/**`; fonts from tokens
  must stay possible
- 2026-12-11 | W1 | build-tokens API: `buildTokens({ root, check = false })`;
  `main` takes `--check`. Rule ids: token-json, token-value, token-type,
  token-reference, token-name, tokens-drift. Invalid input writes nothing;
  findings name the input file and the token path (`a.b.c`) | interfaces.md
- 2026-12-11 | W1 | build-tokens output: `src/styles/tokens.css` holds one
  Tailwind v4 `@theme` block; the leading tier (primitive, semantic, component)
  is dropped; namespaces color -> color, space -> spacing, radius -> radius,
  fontSize -> text, fontWeight -> font-weight, duration -> duration (suggested,
  untested: fontFamily -> font, lineHeight -> leading, letterSpacing ->
  tracking, shadow -> shadow, easing -> ease, else kebab-case); a reference
  becomes `var(--...)`; `src/styles/tokens.ts` nests resolved values by full
  path, `as const`, plus `export type Tokens`; files are read in sorted path
  order, tokens in document order; namespace resets are left to W5 | `@theme`
  variables become Tailwind utilities in W5 (research doc, Design tokens and UI)
- 2026-12-11 | W1 | build-tokens absorbs `scripts/validate-tokens.js`: missing
  `$value` (an object with no non-`$` keys is a token), missing `$type` (own or
  inherited), colour neither hex (`#rgb`, `#rrggbb`, `#rrggbbaa`) nor a
  reference, dimension without px, rem, em or %, semantic colour that is not a
  reference (a warning before, a finding now), JSON that does not parse; an
  unknown `$type` is judged against the DTCG type list; two tokens on one CSS
  variable is token-name; W2 deletes `validate-tokens.js` and its npm entry |
  brief
- 2026-12-11 | W1 | check-commit-msg API:
  `checkMessage(text, { file = 'COMMIT_EDITMSG' })` and
  `checkRange(range, { root })` (finding file = short SHA, line = line in that
  message); `main` takes `<msg-file>` (relative to `io.cwd`) or
  `--range <from>..<to>`; a missing file or an unknown range writes to stderr
  and exits 2. Rule ids: subject-format, subject-length, blank-line | the hook
  and CI forms in interfaces.md
- 2026-12-11 | W1 | check-commit-msg readings: a trailing period, an empty or
  comment-only message, `Merged ...` and an unquoted `Revert ...` are
  subject-format; git's `Merge ...` and `Revert "..."` subjects skip the format
  and length checks; trailers need no rule beyond the blank line after the
  subject | git writes Revert subjects longer than 72 characters
- 2026-12-11 | W2 | Scripts share `scripts/lib/cli.mjs` (finding line, summary,
  usage error, `runIfEntry`), `files.mjs` (walk without following symlinks, line
  count) and `git.mjs`; each script ends with
  `await runIfEntry(import.meta.url, main)`, so the entry branch is tested once
  in `cli.test.mjs` | keeps each script's CLI path covered in-process
- 2026-12-11 | W2 | check-commit-msg drops everything below git's scissors line
  (`git commit -v`), reads CRLF, skips blank lines before the subject; a subject
  that fails the pattern gets one subject-format finding, a trailing period only
  when the pattern matches | git's own cleanup does the same; one finding per
  problem
- 2026-12-11 | W2 | check-ui blanks comments before it scans
  (`scripts/lib/source.mjs`: strings kept, positions kept), scans only `.ts`,
  `.tsx`, `.css` as interfaces.md says, and reports one finding per raw value |
  an issue number (`#123`) or a px note in a comment is not a raw value; one
  finding per value tells the fixer how many to replace
- 2026-12-11 | W2 | Banned phrases match case-insensitively at a word start and
  end anywhere (`seamless` also catches `seamlessly`, `just` does not catch
  `adjust`); the list is the top-level bullets under `## Banned phrases` up to
  the next `#`/`##` heading; a bullet without backticks drops trailing
  punctuation | interfaces.md says `found case-insensitively`; the word start
  avoids hits inside other words
- 2026-12-11 | W2 | Findings print sorted by file (code-point order), then line
  (`sortFindings` in `scripts/lib/cli.mjs`) | stable output for diffs and the
  verify to-do list
- 2026-12-11 | W2 | check-tests counts only test code as tests, for deleted-test
  too: a JS/TS file named `*.test.*`/`*.spec.*` or under `tests/` | the plan
  removes the `tests/*/README.md` stubs; READMEs, fixtures and snapshots are not
  tests, and the literal reading would block that removal
- 2026-12-11 | W2 | deleted-test excuses a test when a non-test file with the
  same stem (any extension) was deleted too (`button.test.ts` covers
  `button.tsx`); a renamed source excuses nothing | tests should move with the
  code they cover
- 2026-12-11 | W2 | coverage-threshold reads the top-level keys of the first
  `thresholds: { ... }` block with comments blanked: a commented-out threshold
  counts as removed, per-glob blocks are ignored, no `vitest.config.*` at the
  merge-base means nothing to compare; skip-or-focus ignores comments;
  `--base=<ref>` is accepted; the base is passed after `--end-of-options`;
  outside a git repo the CLI exits 2 with git's error | a comment is not a
  threshold or a call; a ref is never read as a git option
- 2026-12-11 | W2 | build-tokens writes `@theme` (Tailwind v4 namespaces) and
  supports the simple DTCG types color (hex), dimension (px, rem, em, %),
  duration (ms, s), fontWeight (1-1000 or a DTCG keyword, written as its
  number), fontFamily (quoted where needed), number and cubicBezier; the
  composite types (strokeStyle, border, transition, shadow, gradient,
  typography) are token-type findings that say to split them or extend the
  script | today's tokens use only simple types; a value the script cannot write
  correctly must fail loudly, not produce bad CSS
- 2026-12-11 | W2 | Semantic and component colors must be references
  (`token-value`), as validate-tokens warned; a reference must name a token (not
  a group) of the same `$type`; a token that only points at a broken token gets
  no finding of its own; the same path in two files is a token-name finding on
  the later file | one finding per root cause
- 2026-12-11 | W2 | `scripts/validate-tokens.js` and the `validate-tokens` npm
  script are gone although `.github/workflows/ci.yml:79` still runs
  `npm run validate-tokens` | the orchestrator asked for the deletion and W5
  owns workflows; listed for W5
- 2026-12-11 | W2 | check-docs path rule reads backticked tokens only; relative
  link targets go to the link rule alone, resolved from the file's folder |
  interfaces.md names both, but then a broken link in a root file gives two
  findings for one cause
- 2026-12-11 | W2 | A `@/` token is an import specifier: it passes when
  `src/<x>` exists with or without `.ts`, `.tsx`, `.js`, `.jsx`, `.mjs`, `.json`
  or `/index.{ts,tsx,js}`; any other path must name the exact file. A link that
  resolves outside the repo is a link finding | false positive on
  `src/README.md`; links outside the repo break for everyone else
- 2026-12-11 | W2 | Placeholder characters stay as interfaces.md lists them (`<`
  `>` `*` `{` `}` `$`, space); `[name]` and `…` are not placeholders, since
  Next.js folders such as `[slug]` are real paths. Branch names such as
  `docs/kebab-name` read as paths because `docs` is a top-level folder | the
  docs should write `<name>`; listed for W3/W4
- 2026-12-11 | W2 | Skill frontmatter is read by a small YAML subset (plain,
  single- and double-quoted, folded and literal scalars, nested blocks,
  comments). A valid name is words of lowercase letters and digits joined by
  single hyphens, at most 64 characters (Agent Skills spec). `argument-hint`
  (ponytail) stays a finding for W6 to settle. `.claude/skills` passes when its
  real path equals that of `.agents/skills` | no YAML dependency allowed; the
  spec forbids leading, trailing and double hyphens
- 2026-12-11 | W2 | npm-script rule: flags after `npm run` are skipped, quotes
  and trailing punctuation are stripped from the name, names with `<>{}[]$*|`
  are placeholders; a missing or invalid package.json is one finding on
  package.json | one finding per cause
- 2026-12-11 | W2 | `coverage.include` names code extensions
  (`src/**/*.{ts,tsx,js,jsx,mjs,cjs}`, `scripts/**/*.{ts,js,mjs,cjs}`); the
  exclude list drops `**/*.config.*` (it also hid `src/config/app.config.ts`)
  and the `node_modules`, `.next` and `tests` globs that no longer match
  anything | the brief names src/** and scripts/**; extensions keep README, CSS
  and shell files out of the report
- 2026-12-11 | W2 | vitest.config.ts sets `oxc.jsx.runtime: "automatic"` |
  tsconfig keeps JSX (`preserve`) for Next.js, so the v8 provider could not
  parse untested `.tsx` files and left `src/app/layout.tsx` and
  `src/app/page.tsx` out of the report without failing
- 2026-12-11 | W2 | gitleaks-local runs `gitleaks git` on the repo and
  `gitleaks dir` on a temp copy of
  `git ls-files --cached --others --exclude-standard` (regular files only) |
  `gitleaks dir .` also reads ignored files such as .env.local, which hold real
  local secrets by design; the copy limits the scan to what could be committed
- 2026-12-11 | W2 | gitleaks runs with
  `--redact --no-banner --no-color --log-level error --exit-code 0` and a JSON
  report; each leak prints in the common finding format (rule `secret`, the fix
  names its .gitleaksignore fingerprint). Exit 1 for leaks; exit 2 when gitleaks
  is missing (with Homebrew, `go install` and release-binary hints), exits
  non-zero, writes anything to stderr, or leaves no report | gitleaks exits 0 on
  some errors (outside a git repo it only logs), so stderr is the reliable error
  signal; 2 means the check could not run, as in check-tests
- 2026-12-11 | W2 | verify runs each check as `npm run --silent <script>`
  (package.json stays the one place each command lives), with stdout and stderr
  in one temp file so the output keeps its order, through `node $npm_execpath`
  when npm started it (no shell on Windows), else `npm`. After the per-check
  lines and the failing output it prints `verify: ok (N checks)` or
  `verify: X of N checks failed: <names>` | one line to read after a long
  failure log
- 2026-12-11 | W2 | verify = lint, typecheck, format:check, test:coverage,
  check:docs, check:tests, check:ui, tokens:check, deadcode, gitleaks.
  verify:full = verify, then test:integration,
  `test:e2e -- --pass-with-no-tests`, build | no e2e spec exists yet and
  Playwright exits 1 without one; the flag mirrors Vitest's `passWithNoTests`
  and W5 drops it when specs land
- 2026-12-11 | W2 | `ci:push`, `ci:template` and `ci:pr` are removed (no
  workflow calls them; verify and verify:full replace them);
  `test:e2e:smoke:optional` and its script go too, since `ci:pr` was their only
  caller. `ci:commit` stays: it is the pre-commit tier, not a verify duplicate.
  Docs that still name the removed scripts are check-docs findings for W3/W4 |
  the brief: remove `ci:*` scripts that duplicate verify
- 2026-12-11 | W2 | pre-push runs `npm run verify`, so every push fails until
  the check:docs and check:ui findings (content of later waves) are fixed | the
  brief sets this hook; this wave never pushes
- 2026-12-11 | W3 | W3 owns the wording of the 14 DoD items in `AGENTS.md`,
  `docs/definition-of-done.md` and the PR template; W4 must not change the
  titles: Built to plan; Conventions followed; Tests first; Verify passes; Clean
  and lean; Works on the real path; Docs updated; Events and budgets hold;
  Secure; Independently reviewed; Memory updated; Signed off; Committed, not
  pushed; Evidence for every claim | orchestrator ruling; plan section 5 gives
  sentences, so W3 condensed each to a short title that fits one AGENTS.md line,
  and check:docs compares the three lists
- 2026-12-11 | W3 | Gates for phases 2-5: Build, each slice meets the DoD;
  Verify, `npm run verify:full`, the real path and a fresh review all pass;
  Sign-off and commit, the user signs off and the work is committed; Launch and
  learn, release when the user says, metrics reviewed | the plan sets gates for
  phases 0 and 1 only; `docs/development-plan.md` (W4) must match
- 2026-12-11 | W3 | `AGENTS.md` names the approval categories once and points to
  `docs/guardrails.md` for the full list | keeps the entry file short; the full
  list from the old CLAUDE.md goes to W4 in the hand-off
- 2026-12-11 | W3 | `AGENTS.md` describes the end state: docs W4 creates, `src/`
  paths W5 creates, and Lighthouse inside `verify:full` (W5b) | the entry file
  should not need a rewrite after each wave; the 35 path findings this causes
  are listed in the W3 report
- 2026-12-11 | W3 | Deny list: `--force`, `-f`, `--force-with-lease` and
  `--force-with-lease=` at the start, middle and end of `git push`, plus
  `+refspec` pushes; `git reset --hard` in any position; no pattern of the form
  `*-f*` | prefix matching per the Claude Code docs; a `-f` substring would also
  catch `--follow-tags`; combined short flags, `git -C` and scripts still get
  past it, so the repository ruleset remains the enforcement
- 2026-12-11 | W3 | `.env.staging` is gitignored but not denied | the plan lists
  four patterns, and `Read(.env.*)` would also block `.env.example`; asked the
  owner in the W3 report
- 2026-12-11 | W3 | `knip.json` project gains `!.claude/**` | knip follows the
  skills symlink and reported files twice; the real path `.agents/skills` is
  still scanned
- 2026-12-11 | W3 | Memory files hold one heading and no entries | AC-7; the
  entry format belongs to `docs/context-and-memory.md` (W4)
- 2026-12-11 | W3 | PR template rewritten beyond its DoD section: Summary, How
  it was verified, Definition of done, Notes for the reviewer | the old sections
  named removed scripts, the old `ai/` folder and relative links that break on
  PR pages; the DoD covers their checks
- 2026-12-11 | W3 | `CLAUDE.md` holds three Claude-only notes: the skills
  symlink and `core.symlinks` on Windows, plan mode does not replace the plan
  file, the deny list is a guard and not a security boundary | everything else
  comes from `AGENTS.md` through the import
- 2026-12-11 | W3 | Skills index lists all 17 skills, one line each, and names
  the folder pattern `.agents/skills/<name>/SKILL.md` once; `tech/seo.md` is in
  the docs index | orchestrator rulings (W6 writes nine of the skills; SEO is
  its own tech doc)
- 2026-12-11 | W3 | Old AGENTS.md, CLAUDE.md and Cursor rule content that is
  still true went to W4, W5 and W6 as a hand-off with a target doc per item;
  dropped items are listed there with reasons (READ-ONLY declaration and
  checkpoint commits contradict the modes; external skill paths, the old `ai/`
  folder, removed scripts, unconfigured lint rules and missing helpers are gone)
  | each rule lives in AGENTS.md once; detail belongs in the docs
- 2026-12-11 | W4 | Product: the decision template is
  `product/decisions/pdl-000-template.md` and carries no marker | matches
  ADR-000 and keeps PDL-001 free for the first real record (the check-docs fix
  text suggested pdl-001); a marker in a template would never clear
- 2026-12-11 | W4 | Product: `product/README.md` is the phase-0 hub (fill order,
  project types) and holds the sign-off marker; it is not in the AGENTS.md index
  | sign-off needs a place inside the gated folder; the index names the docs
  agents read, and the README opens the folder
- 2026-12-11 | W4 | Product: a marker is one paragraph per section the user
  decides, starting `TODO(phase-0):` and saying what to write; the literal
  appears nowhere else in `product/`; placeholders are backticked (`<name>`) |
  the gate counts every occurrence, fenced code included; raw angle brackets
  render as hidden HTML on GitHub, and check-docs skips backticked placeholders
- 2026-12-11 | W4 | Product: the README fill order is vision, personas,
  competitive analysis, positioning, PRD, metrics, stories, brand, voice and
  tone, go-to-market, roadmap | each step uses the answers before it; the
  AGENTS.md index order is unchanged
- 2026-12-11 | W4 | Product: event names are `object_action`, snake*case, past
  tense (`invoice_sent`); the old `[category]*[action]\_[object]`convention is
  gone | plan section 4 fixes`object_action`; `docs/analytics.md`(docs-eng)
  and`src/lib/analytics`(W5) follow the map in`product/metrics.md`
- 2026-12-11 | W4 | Product: copy rules moved from the copy guidelines in
  `design/design-system-central.md` to `product/voice-and-tone.md`; "Something
  went wrong" is banned, though the old guide cited it as good copy | one home
  for copy rules; the phrase says neither what happened nor what to do
- 2026-12-11 | W4 | Product: 62 banned phrases in three groups (hype, filler,
  vague errors), each group saying what to write instead; left out magic, unlock
  your, your journey, easy, just, submit, learn more, leverage, ultimate |
  check:ui matches at word start with no word end and reads every line of
  `strings.ts`, keys included, so these would flag real terms (magic link, an
  Ultimate plan) and keys such as `submit`
- 2026-12-11 | W4 | Product: dropped from the old product docs: OKRs, the
  analytics tool list, AI prompt blocks, revision history, the roadmap's emoji
  and Not doing list, the design brief's prompt templates and numeric motion
  rules, milestone and layer labels | tools are chosen in phase 1; prompts are
  tool-specific; git keeps history; non-goals live in `vision-and-strategy.md`;
  motion values belong in tokens (handed to design)
- 2026-12-11 | W4 | Product: incident write-ups in
  `docs/runbooks/incident-response.md` and `tech/security.md` now go to
  `docs/memory/gotchas.md` (or an ADR), and `docs/development-plan.md` stores
  specs in `docs/plans/` | all three pointed at the deleted `docs/00-context/`;
  the owning agents may reword
- 2026-12-11 | W4 | Product: forward references kept in `product/`:
  `design/design-system.md` (W4 design), `docs/analytics.md` (W4 docs-eng),
  `docs/guardrails.md` (W4 docs-process), `src/lib/analytics` and
  `src/content/strings.ts` (W5) | the plan layout fixes each path; 7 check-docs
  findings until they exist
- 2026-12-11 | W4 | Product: `product/go-to-market.md` names today's
  `docs/compliance-checklist.md` and `docs/pre-launch-checklist.md`, not
  `docs/checklists/` | no finding now; docs-eng updates both paths when it moves
  the files
- 2026-12-11 | W4 | Design: motion values are tokens (`duration.normal` 200 ms
  by default, `easing.out` for elements that enter or leave, `easing.inOut` for
  elements that stay and move); the rules live in `design-system.md`, reduced
  motion in `accessibility.md` | the old design brief's motion rules, handed
  over by the product agent; one home per rule
- 2026-12-11 | W4 | Design: line heights became `lineHeight` tokens; font
  families did not: phase 1 adds `fontFamily` tokens from the brand's type
  intent, and W5a decides the scaffold's font loading | a font token depends on
  how the font loads, which is W5a's call
- 2026-12-11 | W4 | Design: no shadow tokens; the first shadow first needs
  `scripts/build-tokens.mjs` to learn the composite `shadow` type, test first |
  the build rejects composite types today
- 2026-12-11 | W4 | Design: one light theme; a dark mode is a phase-1 choice (a
  dark set of semantic colours, a build change test first, an ADR) | the build
  writes one `@theme`; the old `.dark` block in `globals.css` has no token
  source
- 2026-12-11 | W4 | Design: status colours point at the 700 steps (the 500s
  measured 2.2 to 3.8:1 on white) and `border.strong` at neutral 500 (3:1 for
  control outlines); `design-system.md` lists the pairs that pass AA | the old
  values failed WCAG 2.2 AA
- 2026-12-11 | W4 | Design: shared primitives and composed components live in
  `src/components/ui`, sections in their module, icons only behind
  `src/components/icons`; shadcn/ui is an optional phase-1 kit that needs the
  user's approval, not the stack; the `cn` helper is gone | plan layout and D8;
  Radix, clsx and tailwind-merge are not installed
- 2026-12-11 | W4 | Design: icon sizes 16, 20 and 24 px are the spacing steps 4,
  5 and 6; stroke and style come from the brand's icon intent, not a fixed 1.5
  px | one source per value
- 2026-12-11 | W4 | Design: the design workflow is nine tool-neutral steps; v0,
  Cursor-rule, Figma and Pencil instructions are dropped; design files are
  committed under `design/` or linked from the flow file | plan target layout
  (tool-neutral); `.cursor/rules/design.mdc` was deleted in W3
- 2026-12-11 | W4 | Design: axe runs inside each critical journey's `@smoke`
  spec in `tests/e2e/` with the wcag2a to wcag22aa tags; the design docs no
  longer name `tests/accessibility/` or `npm run test:a11y` | W5b folds
  `tests/accessibility/` into e2e and removes the script
- 2026-12-11 | W4 | Design: the flow format lives in `ux-guidelines.md`; the
  template flows say to replace them in phase 1 | one file per topic; no README
  in `design/ux-flows/`
- 2026-12-11 | W4 | Design: forward references kept in `design/`:
  `src/components/ui`, `src/components/icons`, `src/content/strings.ts`,
  `src/emails/` (W5a), `docs/coding-standards.md` and `docs/naming.md` (W4
  docs-eng), each named once | the plan layout fixes each path; 6 check-docs
  findings until they exist
- 2026-12-11 | W4 | Design: fixed incoming references in files other areas own
  (`docs/README.md` rows, the copy pointers in `docs/development-plan.md` and
  `ai/prompts/feature-prompt-template.md`, the Pencil pointers in `ai/mcp/` and
  `docs/ai-tools-comparison.md`, the `ai/context/codebase-map.md` tree); left
  `design/search-discovery.md:182` to tech | product-agent precedent; that file
  is tech's and becomes `tech/seo.md`
- 2026-12-11 | W4 | Tech: R9 (orchestrator ruling) applied: the secret env files
  are `.env`, `.env.local`, `.env.*.local`, `.env.production` and
  `.env.staging`; `.gitignore`, the `.claude/settings.json` deny list and the
  AGENTS.md rule cover that set, and `tech/security.md` states it once, with
  `.env.example` as the only committed env file and the place agents read
  variable names; the three specific `.local` lines in `.gitignore` folded into
  `.env.*.local` | one set everywhere; a `.env.*` pattern would also hide
  `.env.example`
- 2026-12-11 | W4 | Tech: performance budgets are Google's "good" values:
  Lighthouse with default mobile settings on the production build, LCP <= 2.5 s,
  CLS <= 0.1, TBT <= 200 ms, JavaScript <= 150 KB compressed per page; field p75
  LCP <= 2.5 s, INP <= 200 ms, CLS <= 0.1; the old 80 KB and score targets are
  dropped | the old targets were warn-only and unmeasured; W5b makes these
  errors in `.lighthouserc.json` inside `verify:full`
- 2026-12-11 | W4 | Tech: the ADR template has the product decision template's
  shape (status, date, decided by, context, decision, options table,
  consequences); a changed decision gets a new ADR that supersedes the old one;
  ADR-001 and ADR-002 keep their 2026-03-15 date, marked revised 2026-12-11 |
  one record format; git dates the originals
- 2026-12-11 | W4 | Tech: PostgreSQL, Vercel, Neon, Auth.js, Drizzle and Zod are
  not the default: database and ORM, auth, hosting, monitoring, analytics
  provider, email sender, validation library, component kit and dark mode are
  phase-1 rows in `tech/tech-stack.md`; its Installed table already lists
  Tailwind 4, `@tailwindcss/postcss`, `lucide-react` and `@axe-core/playwright`
  | no ADR chose those services (W3 item 37); the plan's W5 row installs the
  four packages
- 2026-12-11 | W4 | Tech: `tech/data-model.md` and `tech/api-spec.md` are
  templates; the Auth.js and Drizzle tables and the users endpoints are gone;
  the response envelope and pagination stay, matching
  `src/types/shared.types.ts`; database naming lives only in `docs/naming.md` |
  the old content described packages that were never installed, and its index
  naming disagreed with `NAMING_CONVENTIONS.md`
- 2026-12-11 | W4 | Tech: `tech/security.md` drops the OWASP and CWE tables, the
  security system prompt with its unsourced 47-56% figure, the SAST tool table
  and the manual RLS protocol; it keeps checkable rules (trust boundaries, the
  two-user integration test, headers, webhooks, logging, audit, Dependabot) and
  the review question from W3 item 35 | rules an agent can apply and prove;
  `docs/development-plan.md` section 6 still cites the prompt (handed to
  docs-process)
- 2026-12-11 | W4 | Tech: middleware is not the access check: every route
  handler, server action and module function checks the session and the record's
  owner; client components get server actions as props, so client code never
  imports another module | middleware checks alone can be bypassed and server
  actions are public endpoints; importing a module's `index.ts` into client code
  would pull its server code into the bundle
- 2026-12-11 | W4 | Tech: `tech/seo.md` drops `SearchAction`, `HowTo`, the Core
  Web Vitals numbers (kept only in `tech/performance.md`) and the PR "SEO:"
  line; only production is indexed (`robots.ts` reads `NEXT_PUBLIC_APP_ENV`);
  JSON-LD is the one `dangerouslySetInnerHTML` use without a sanitiser, with `<`
  escaped | Google retired the sitelinks search box and HowTo results; one home
  per number; the PR template has no SEO line
- 2026-12-11 | W4 | Tech: production deploys from a version tag (release
  workflow, then `cd-production.yml`) or by a manual run, which is also the
  rollback; staging deploys after CI passes on a push to `staging`;
  `infra/README.md` and `tech/security.md` describe W5c's end state (deploys
  only with `DEPLOY_ENABLED` set to `true`, Dependabot cooldown) | that is what
  the workflows do; `infra/environments/production.md` said merge to `main`
  deploys; the plan's CI hygiene and W5 rows
- 2026-12-11 | W4 | Tech: `infra/README.md` does not name `scripts/setup.sh` |
  it checks for Node 20; whether it stays is docs-process's call
- 2026-12-11 | W4 | Tech: forward references kept in `tech/` and `infra/`:
  `docs/coding-standards.md` (4), `docs/naming.md`, `docs/testing.md`,
  `docs/analytics.md` (2 each; W4 docs-eng), `docs/guardrails.md` (3),
  `docs/git-and-ci.md` (2; W4 docs-process), `src/content/strings.ts` (5),
  `src/components/ui`, `src/components/icons`, `src/emails/` (W5a) | the plan
  layout fixes each path; 23 check-docs findings until they exist
- 2026-12-11 | W4 | Tech: fixed incoming references in files other areas own:
  the renamed ADR and SEO paths in `CONTRIBUTING.md`, `README.md`,
  `ai/context/codebase-map.md`, `docs/README.md`, `docs/development-plan.md`,
  `docs/glossary.md`, `docs/template-customization.md` and
  `docs/vibe-coding-guide.md`; the section name in
  `docs/runbooks/incident-response.md`; the infra path in
  `tests/integration/README.md` | product and design precedent; paths and
  section names only
- 2026-12-11 | W4 | Docs-process: deleted `docs/README.md` | the docs index in
  `AGENTS.md` and the map in `README.md` cover it; a third index drifts
- 2026-12-11 | W4 | Docs-process: deleted `scripts/setup.sh` and its row in
  `scripts/README.md` | it required Node 20, called a missing `check-all` script
  and repeated `infra/README.md` (Local setup)
- 2026-12-11 | W4 | Docs-process: feature pull requests are squash merged into
  `staging`; `main` is promoted by a pull request from `staging`, merged with a
  merge commit and tagged `v<major>.<minor>.<patch>`; production fixes go
  through `staging`; a branch is rebased before its first push and merges
  `staging` after | squash or rebase on promotion copies commits under new IDs,
  so later promotions can conflict; pushed history is never rewritten
- 2026-12-11 | W4 | Docs-process: a project's repository makes `staging` its
  default branch | clones, pull requests and Dependabot security updates (which
  always target the default branch) then start from `staging`; version updates
  use `target-branch: staging` (W5c)
- 2026-12-11 | W4 | Docs-process: one ruleset per branch (deletion,
  non_fast_forward, pull_request; `staging` squash only, `main` merge only; no
  required approvals; no bypass actors), then a `require CI` ruleset once CI has
  run | a repository made from a template does not inherit rulesets; a bypass
  list would let agents with the user's credentials push directly; private
  repositories need GitHub Pro, Team or Enterprise Cloud for rulesets
  (documented)
- 2026-12-11 | W4 | Docs-process: the process docs drop the HUMAN-OWNED marker |
  the approval list in `docs/guardrails.md` covers it;
  `ai/mcp/cards/filesystem.md:19` still names it (docs-eng)
- 2026-12-11 | W4 | Docs-process: a plan file is deleted after its release, and
  progress entries are pruned at each release | docs describe what the code does
  now; git history keeps old plans
- 2026-12-11 | W4 | Docs-process: one shape per note: progress entry (date and
  task, Status, Done, Evidence, Next, Open; newest first), gotcha (Where,
  Symptom, Cause, Fix, Found), handoff (Status, Goal, State, Done, Next, Watch
  out, Open; under 2k tokens) | the next session can scan them
- 2026-12-11 | W4 | Docs-process: `docs/git-and-ci.md` links `AGENTS.md`
  (Commands) for what `verify:full` runs instead of listing it | W5b decides
  whether Lighthouse joins it
- 2026-12-11 | W4 | Docs-eng: object shapes are `interface`, and `type` is for
  unions, intersections and aliases; W3 hand-off item 17 ("`type` over
  `interface` unless extending") dropped | typescript-eslint's stylistic config
  enforces `consistent-type-definitions`; the docs follow the lint
- 2026-12-11 | W4 | Docs-eng: `'use client'` stays off layouts because a client
  file pulls in everything it imports; the claim that it turns every child into
  a client component (W3 item 16) is not repeated | children passed as props can
  stay Server Components
- 2026-12-11 | W4 | Docs-eng: middleware is not named as the place for auth
  checks; W3 item 22 dropped | `tech/security.md` (Access control) makes every
  handler, server action and module function check the session
- 2026-12-11 | W4 | Docs-eng: deleted `docs/compliance-checklist.md` instead of
  moving it into `docs/checklists/` | it described the old layer model,
  milestones and branches; check:docs, verify, `docs/start-a-new-project.md` and
  the pre-launch checklist cover what was still true
- 2026-12-11 | W4 | Docs-eng: the checklist is `docs/checklists/pre-launch.md`,
  moved in its own commit before the rewrite | rename detection keeps its
  history; the naming move went in with its rewrite and shows as a delete and an
  add (commits are not rewritten)
- 2026-12-11 | W4 | Docs-eng: no connector cards; a project declares each MCP
  server in an ADR and follows `docs/agent-tools.md` (MCP servers); no package
  names, config file names or CLI flags | the plan requires no server and the
  research doc has none of those facts; a docs server is mentioned as an option,
  unnamed
- 2026-12-11 | W4 | Docs-eng: test files are `<file>.test.ts` next to the code,
  `tests/integration/<name>.integration.test.ts` and
  `tests/e2e/<journey>.spec.ts` tagged `@smoke` (W3 item 25); an `it` title says
  what the unit does in the present tense, not
  `should <behaviour> when <condition>` (W3 item 24) | none of the 270 `it(` and
  `test(` titles in `scripts/` starts with "should"
- 2026-12-11 | W4 | Docs-eng: no fixed number of edge cases per acceptance
  criterion (W3 item 24 said two); `docs/testing.md` lists the kinds to look for
  | DoD item 3 says "edge cases"; a count invites filler tests
- 2026-12-11 | W4 | Docs-eng: `docs/analytics.md` fixes no function or type
  names: an event list type, one send function, a consent gate and a provider
  interface whose default sends nothing | W5a names them; the doc stays true
  either way
- 2026-12-11 | W4 | Docs-eng: the glossary drops the vibe-coding terms and the
  unverified tool claims (plan and thinking flags, skill routing, CRAFT) | none
  is in the plan or the research doc; the Project terms table stays first for
  the skills that read the glossary
- 2026-12-11 | W4 | Docs-eng: `.codex/skills` in the research doc lost its
  backticks too | another tool's folder, same rule as the two the brief named;
  formatting only
- 2026-12-11 | W4 | Docs-eng: CODEOWNERS loses only `/ai/`; `/.cursor/` stays |
  `.cursor/rules/agents.mdc` still exists
- 2026-12-11 | W4 | Docs-eng: the HUMAN-OWNED marker went with
  `ai/mcp/cards/filesystem.md` | closes the docs-process decision that left
  `ai/mcp/cards/filesystem.md:19` to docs-eng (W3 item 2);
  `git grep HUMAN-OWNED` outside this plan -> no output
- 2026-12-11 | W4 | Docs-eng: `docs/agent-tools.md` says how Antigravity CLI
  loads `AGENTS.md` is unchecked, and lists Gemini CLI's skills as not checked |
  the research doc has no fact on either
- 2026-12-11 | W5 | orchestrator ruling R8: W5 runs as three sequential agents
  (W5a app code, W5b tests and `verify:full`, W5c CI and dependencies); W6 as
  two (W6a process skills, W6b domain skills, adaptations, README, notices); W7
  as a clean verify, two fresh consistency passes with fixes, then a fresh
  reviewer with fixes; W8 as a cleanup agent, then the orchestrator's quiz and
  owner-terms grep | sequential agents avoid conflicts in one working tree
- 2026-12-11 | W5 | orchestrator ruling: W4 ran sequentially (product, design,
  tech and infra, docs-process, docs-eng), and `design/search-discovery.md`
  moved to `tech/seo.md` | one working tree; SEO and AEO is its own topic
- 2026-12-11 | W5 | orchestrator ruling R10: `.env.example` names `NEXTAUTH_URL`
  and `NEXTAUTH_SECRET` while the deploy workflows pass `AUTH_SECRET` and
  `PROD_AUTH_SECRET`; left as is for the owner | renaming environment variables
  needs the owner's approval; auth is a phase-1 choice
- 2026-12-11 | W5 | orchestrator ruling R11: AC-10 (one SHA on `main` and
  `staging`) is this template's landing criterion (D6, W9); projects promote
  `staging` to `main` through a pull request, so their `main` matches the tree
  of `staging`, not its SHA | GitHub merges create new commits and project
  rulesets forbid direct pushes
- 2026-12-11 | W5 | W5a: Tailwind namespace resets in `globals.css`: color,
  spacing (also the bare-number multiplier), font, text, font-weight, leading,
  tracking, radius, shadow, inset-shadow, drop-shadow, text-shadow, ease,
  animate; breakpoint, container, aspect, perspective and blur keep their
  defaults; a bare `transition-*` takes `--duration-normal` and `--ease-in-out`
  | AGENTS.md makes colour, space, type, radius, shadow and motion token-only;
  no token group covers layout; `duration-<n>` cannot be turned off, so the docs
  keep `duration-(--duration-<name>)`
- 2026-12-11 | W5 | W5a: no font loading yet: pages use the system stack from
  Tailwind's base styles until phase 1 adds `fontFamily` tokens; a token named
  `sans` becomes the default (`design/design-system.md`, Type) | no `fontFamily`
  token exists; the typeface is phase 1's brand choice
- 2026-12-11 | W5 | W5a: Tailwind scans `src/` only (`source("../")`) |
  automatic detection read the docs and built `bg-[#3b82f6]`, `p-[13px]` and
  `w-[12px]` from their counter-examples
- 2026-12-11 | W5 | W5a: `lucide-react` goes in `dependencies`, the Tailwind
  pair in `devDependencies` | the app imports icons at runtime; Tailwind runs at
  build time
- 2026-12-11 | W5 | W5a: analytics names: `AnalyticsEvents` (event list),
  `createAnalytics(provider)` returning `track` (the one send function) and
  `setConsent`, consent withheld at start, `SILENT_PROVIDER` default,
  `BROWSER_ANALYTICS` for client components, `ANALYTICS_EVENT_NAMES` for the
  name test, kept equal to the list by a type test | a factory, not module
  state, lets server code gate per user and request; the core is plain
  TypeScript for mobile
- 2026-12-11 | W5 | W5a: example module `feedback`: `FeedbackPrompt`, the only
  client component, sends `feedback_sent` (`is_helpful: boolean`); the page
  passes its copy as a prop; buttons "Give a thumbs up" and "Give a thumbs
  down"; rows added to the module map and the metric map as demo rows | buttons
  are a verb and an object; components hold no text
- 2026-12-11 | W5 | W5a: `src/components/ui` holds `Button` only, the one
  primitive the demo uses; `design/components.md` and `tech/architecture.md`
  stay as written | W4 hand-off: no empty or placeholder file
- 2026-12-11 | W5 | W5a: `no-restricted-imports` patterns: `^@/modules/[^/]+/`
  (deep module import); an index file by alias or relative path, modules
  excepted; a shared folder imported whole (a top-level `src/` folder other than
  `modules`, `components/<folder>`, `lib/analytics`); `^lucide-react(?:/|$)`;
  the icons folder reuses the list without the last | a regex cannot tell a
  folder from a file under `lib/`, so lib folders are listed in the pattern
- 2026-12-11 | W5 | W5a: the fixture test is `eslint.config.test.ts` next to the
  config; Vitest includes root `*.test.*` files; `docs/testing.md` says so | a
  unit test sits next to the file it tests
- 2026-12-11 | W5 | W5a: `knip.json` drops `entry: src/**` (every file was an
  entry, so unused exports in `src/` went unreported), adds `css` to `project`
  for the Tailwind plugin, drops stale ignores, and scopes one exception to the
  generated `Tokens` type | plan section 4 names knip with its Next and Vitest
  plugins; the generated file is outside lint and coverage too
- 2026-12-11 | W5 | W5a: props interfaces stay unexported until a caller needs
  them | knip reports unused exported types
- 2026-12-11 | W5 | W5a: deleted `src/README.md` (outdated folder map citing
  removed rule files), `src/config/app.config.ts` and its test (nothing imported
  them; placeholder routes, URLs and flags) and the unused types in
  `shared.types.ts`; `tech/api-spec.md` describes the pagination shape instead
  of `PaginatedResponse` | no role; `tech/architecture.md` holds the folder map
- 2026-12-11 | W5 | W5a: `.env.example` left as is although
  `NEXT_PUBLIC_APP_NAME`, `NEXT_PUBLIC_APP_URL`, `NEXT_PUBLIC_APP_ENV` and both
  `NEXT_PUBLIC_FEATURE_*` are no longer read | changing environment variables
  needs the owner (R10)
- 2026-12-11 | W5 | W5a: `"type": "module"` set | it ends the warnings and every
  tool loads its config as before (Vitest still resolves `__dirname`)
- 2026-12-11 | W5 | W5a: `page.tsx` and `layout.tsx` have no unit test | route
  files only compose; W5b's smoke spec covers them
- 2026-12-11 | W5 | orchestrator ruling R12: "no barrel files in shared folders"
  is checked on the file, not the import: an index file under `src/` other than
  `src/modules/<name>/index.ts` is an error (`no-restricted-syntax`, selector
  `Program`, files `src/**/index.{ts,tsx,js,jsx,mts,cts,mjs,cjs}`) | a barrel
  can only be an index file; the import patterns missed barrels in other
  second-level folders (`@/lib/payments`, `@/content/legal`) and rejected files
  directly under `src/` or `src/components/` (`@/env`, `@/components/Header`)
- 2026-12-11 | W5 | W5a: supersedes the earlier W5a line on the
  `no-restricted-imports` patterns, including its hand-kept list of lib folders:
  both barrel patterns (an index file named outright; a shared folder imported
  whole) are deleted, and the one entry keeps `^@/modules/[^/]+/` and
  `^lucide-react(?:/|$)`; the icons folder still reuses it without the lucide
  pattern | after R12 neither catches anything: an index file outside a module
  is an error itself, and the module pattern already rejects
  `@/modules/<name>/index`
- 2026-12-11 | W5 | W5a: the fixtures lint with
  `tseslint.configs.disableTypeChecked` as override and fail on any parse error
  | the TypeScript project service opens only files on disk, so a fixture that
  names a new file needs no type information; the rules under test need none
- 2026-12-11 | W5 | W5a: R12's `ignores` is taken as written, so a nested index
  inside a module or a module `index.tsx` is an error too | the message and both
  docs say only `src/modules/<name>/index.ts` may exist; widening it is the
  owner's call
- 2026-12-11 | W5 | orchestrator ruling R13: under R12's rule an index file
  nested inside a module (`src/modules/<name>/<folder>/index.ts`) and a module
  `index.tsx` stay errors; only `src/modules/<name>/index.ts` may exist | one
  entry point per module; a nested barrel recreates inside the module the
  problem R12 removes; the rule's message, `tech/architecture.md` and
  `docs/coding-standards.md` already say so
- 2026-12-12 | W5 | W5b: `npm run verify:full` runs without Lighthouse; the
  budgets are enforced by the Lighthouse CI job on pull requests. This departs
  from plan line 188 (section 4: "`npm run verify:full` adds integration, e2e
  with axe, build and Lighthouse") and from W4's "errors in `.lighthouserc.json`
  inside `verify:full`" | no Lighthouse dependency is approved and the owner has
  not answered; before a pull request the budgets can only be checked by hand,
  in Chrome DevTools
- 2026-12-12 | W5 | W5b: Vitest has two projects: `unit` (tests in `src/` and
  `scripts/`, and root `*.test.*` files) and `integration`
  (`tests/integration/`); `npm run test`, the coverage run, and so
  `npm run verify` and pre-push, leave integration tests out; `verify:full` and
  CI run them. Supersedes W1's single `include` | the fast checks then need no
  database or other service once a project's integration tests do; W2's coverage
  settings are unchanged
- 2026-12-12 | W5 | W5b: Playwright's web server runs
  `npm run build && npm run start -- --port 3100` with
  `reuseExistingServer: false` and a 180 s timeout, so `verify:full` builds
  twice | a run never tests stale code, and port 3100 keeps a dev server on 3000
  out of it; the second build costs about 14 s of the 52 s
- 2026-12-12 | W5 | W5b: CI keeps 2 retries and one worker;
  `PLAYWRIGHT_BASE_URL` is dropped | the brief asks only for no retries locally;
  with a fixed port nothing needs the variable
- 2026-12-12 | W5 | W5b: one smoke spec for the one journey there is, the demo
  home page (`tests/e2e/home.spec.ts`): main content and icon, the skip link as
  the first Tab stop, and the thanks after "Give a thumbs up"; after each step
  that changes the page, `expectNoAxeViolations` (`tests/e2e/axe.ts`) runs axe
  and reports rule id, help and element HTML; the spec takes its copy from
  `@/content/strings` | `product/prd.md` names no critical journey yet
  (`TODO(phase-0)`); a copy edit then breaks no spec
- 2026-12-12 | W5 | W5b: the integration test is a `.tsx` file; `docs/naming.md`
  allows `.integration.test.ts` or `.tsx` | it renders a component
- 2026-12-12 | W5 | W5b: `tests/README.md` deleted, not rewritten | it described
  sharding, a real database, `test:a11y` and msw; `docs/testing.md` holds the
  topic; no other doc outside `.github/workflows/` said integration tests need
  `TEST_DATABASE_URL`
- 2026-12-12 | W5 | W5b: `.lighthouserc.json` keeps only the four budget
  assertions (LCP 2500 ms, CLS 0.1, TBT 200 ms, `resource-summary:script:size`
  153600 bytes) and drops the score and FCP assertions and
  `startServerReadyPattern: "ready on"` | `tech/performance.md` sets these
  budgets and no others; Next 15 prints "Ready in", which the LHCI default
  pattern (`listen|ready`, any case) matches and "ready on" does not
- 2026-12-12 | W5 | W5b: removed `ci:commit`; supersedes W2's "`ci:commit`
  stays: it is the pre-commit tier" | the pre-commit hook runs lint-staged and
  typecheck itself, and no hook, doc or workflow calls the script
- 2026-12-12 | W5 | W5b: `docs/git-and-ci.md` (CI) lists the Lighthouse job like
  every other job | `tech/performance.md` points there for it; `ci.yml` runs it
  on pull requests only, which the doc's "a skipped job counts as failed" does
  not allow, so W5c settles the trigger
- 2026-12-12 | W5 | orchestrator ruling R14: `ci.yml` also runs on
  `workflow_dispatch`, with every AC-10 job, so CI can run on a branch by hand
  (the orchestrator tries it on the working branch before landing); for this
  event the commit-message step checks the range from the merge-base with
  `origin/main` to `HEAD` | the landing (W9) pushes straight to `staging` and
  `main`, so a red run found only afterwards costs a fix-forward on both; a
  manual run helps projects too
- 2026-12-12 | W5 | W5c: the lockfile was resolved with npm 11.21.3
  (`--package-lock-only --ignore-scripts`), then normalised with npm 10.9.9,
  which changed no version | npm 10.9.9 and 10.9.11 crash on vite 8.4's optional
  peers (`Cannot read properties of null (reading 'edgesOut')`); the result
  installs with `npm ci` on npm 10
- 2026-12-12 | W5 | W5c: vitest and `@vitest/coverage-v8` raised together in
  `package.json` | each pins the other's exact version, so `npm update` cannot
  move one alone
- 2026-12-12 | W5 | W5c: Prettier 3.10.2 reformatted 4 files in the dependency
  commit (one old Decision log line, `scripts/check-tests.mjs`,
  `scripts/lib/frontmatter.mjs`, `src/types/shared.types.ts`) | format:check
  failed on them after the update; formatting only
- 2026-12-12 | W5 | W5c: actions moved to a newer major: actions/checkout v4 ->
  v7.0.1, actions/setup-node v4 -> v7.2.0, actions/upload-artifact v4 -> v7.0.2,
  actions/download-artifact v4 -> v8.0.2, treosh/lighthouse-ci-action v11 ->
  13.8.0, softprops/action-gh-release v2 -> v3.0.5; orhun/git-cliff-action stays
  on v3.3.0 | each old major runs on node20, which GitHub removed from its
  hosted runners on 2026-09-23 (GitHub changelog, Node 20 deprecation); each
  move is to the newest major, on node24, and no breaking change in them touches
  these workflows; git-cliff-action v3 is a supported Docker action
- 2026-12-12 | W5 | W5c: the Lighthouse pin comment is `# 13.8.0` | treosh's
  tags have no `v`; the comment names the real tag
- 2026-12-12 | W5 | W5c: workflow lint is the `actionlint` job (check name
  "workflow lint") in `ci.yml`, run on every push, pull request and manual run;
  `lint-workflows.yml` deleted | R14 wants every AC-10 job in one manual run of
  `ci.yml`; GitHub leaves a required check pending when a paths filter skips its
  workflow; always is a superset of the plan's "when workflows change"
- 2026-12-12 | W5 | W5c: CI installs gitleaks 8.30.1 and actionlint 1.7.12 from
  their release archives, checked against the published SHA-256 sums, instead of
  gitleaks-action and rhysd/actionlint | gitleaks-action needs a licence key for
  organisation repositories and scans git history only; the CLI runs the same
  `npm run gitleaks` (git and dir) as verify
- 2026-12-12 | W5 | W5c: the CI workflow is named `CI` (was "Quality Gates &
  Tests"), and `cd-staging.yml` listens for that name | `infra/README.md` calls
  it the CI workflow; on the landing push to `staging` the old `cd-staging` copy
  waits for the old name and the new one's gate is off, so no echo-only deploy
  runs (the Risks note expected one)
- 2026-12-12 | W5 | W5c: no `ci.yml` job has `needs:`; only lighthouse has an
  `if:` (pull_request or workflow_dispatch); no summary job;
  `docs/git-and-ci.md` drops "a skipped job counts as failed" | each job reports
  its own check; GitHub Docs (control jobs with conditions; troubleshooting
  required status checks, read 2026-12-12): a job skipped by a condition reports
  success, even when required
- 2026-12-12 | W5 | W5c: `ci.yml` concurrency groups a pull request by ref and
  gives each push or manual run its own group (`github.run_id`); deploy and
  release workflows queue (`cancel-in-progress: false`) | with one group per
  branch, a third quick push replaces the pending run of the second, which
  leaves a commit on `main` or `staging` without CI
- 2026-12-12 | W5 | W5c: every checkout sets `persist-credentials: false`, every
  job has `timeout-minutes`, and `run:` uses bash with pipefail; the e2e job
  uploads `test-results/` only when it fails | no step pushes; a hung job stops;
  a failed e2e run keeps its Playwright traces
- 2026-12-12 | W5 | W5c: `release.yml` loses the "Append to release notes" step,
  its setup-node and the publish job's checkout | the step wrote
  `docs/release-notes.md` on the runner and never committed it, and put the
  changelog into shell through `${{ }}`; the changelog now reaches the release
  only as an action input
- 2026-12-12 | W5 | W5c: the deploy workflows pass the version and SHA to shell
  through `env:`, and their commented Vercel example became a note to pin the
  host's action | no event data inside `run:`; the example was an unpinned
  `uses:` line, which the pin check flags
- 2026-12-12 | W5 | W5c: Dependabot: groups `npm` (minor and patch) and
  `actions` (all), `target-branch: staging`, cooldown npm 7 days default and
  minor, 3 days patch, Actions 7 days default; commit prefixes `build` and `ci`
  with scope | GitHub's options reference (read 2026-12-12) does not support
  days per semver level for GitHub Actions; short group names keep a grouped
  title within 72 characters; the prefixes pass check-commit-msg
- 2026-12-12 | W5 | W5c: Dependabot still ignores npm majors but includes
  Actions majors; `tech/security.md` and `tech/tech-stack.md` now say "major npm
  updates" | the old config already allowed Actions majors; runners drop old
  action runtimes (node20 in 2026) and a new major is often the only release on
  the new one; merging one is a CI change that needs the user's approval
- 2026-12-12 | W5 | W5c: the "remove the demo" step is step 6 of
  `docs/start-a-new-project.md`, done by the change that builds the first real
  screen in phase 2 | before phase 0 there is no real screen, event or
  integration test to replace the demo's; `src/app/page.tsx` and
  `tests/e2e/home.spec.ts` already say phase 2
- 2026-12-12 | W5 | W5c: the "require CI" ruleset in
  `docs/start-a-new-project.md` lists all eleven check names, lighthouse
  included | lighthouse runs on every pull request, the only event the ruleset
  gates; it is missing from the first push run, and the step says so
- 2026-12-12 | W6 | W6a: each new description is one plain YAML line with no
  `: ` or ` #`; the bodies are wrapped at 80 columns as Prettier formats them |
  Prettier folds a long description over several lines, which is valid YAML and
  which check-docs reads, but one plain line is the form simple frontmatter
  readers also handle; whether Prettier formats the original skills is W6b's
  choice
- 2026-12-12 | W6 | W6a: skills name repository files as backticked paths from
  the root, not relative links | agents work from the root and `AGENTS.md`
  writes paths the same way; check-docs checks them today and after W6b's
  skill-relative change
- 2026-12-12 | W6 | W6a: the review and deslop diff is
  `git diff --merge-base origin/staging`, and for a release
  `git diff origin/main...origin/staging` | feature branches start from
  `staging` (`docs/git-and-ci.md`); the merge-base form includes staged and
  uncommitted work, since review (change loop step 6) comes before the commit
  (step 7); untracked files are left out, so the skill says to stage them
  (checked in a scratch repo)
- 2026-12-12 | W6 | W6a: the reviewer may read the repository beyond the diff |
  "the plan and the diff only" (DoD item 10) withholds the author's reasoning,
  not the code; the security question in `tech/security.md` asks for the data
  flow of the changed code, which a diff alone does not show
- 2026-12-12 | W6 | W6a: review severities are blocker, major, minor and nit; an
  unfixed blocker or major is named in the report for the user's sign-off | DoD
  item 10 allows fixed or recorded; items 12 and 14 leave a known defect to the
  user
- 2026-12-12 | W6 | W6b1: in check-docs, a file under `.agents/skills/<name>/`,
  nested files included, reads a backticked path from the repo root or from the
  skill's folder, not from its own folder; `.agents/skills/README.md` and every
  other file keep the root reading; a token still counts as a path only when its
  first segment names a top-level entry, so `references/x.md` in a skill stays
  unchecked | Agent Skills files name bundled files from the skill's root;
  widening rule 3 was not asked for
- 2026-12-12 | W6 | W6b1: ponytail's `argument-hint` goes under `metadata`;
  check-docs keeps its key list | the top-level keys stay the set every skill
  here uses, which reads the same in Codex, Copilot, Cursor and Gemini; the key
  only drives Claude Code's autocomplete hint, and the body already lists the
  levels; the cost is one moved key against upstream, listed as a local change
- 2026-12-12 | W6 | W6b1: the three glossary lines say "the Project terms in
  `docs/glossary.md`" and drop "(if it exists)" | the file is part of the
  template, and check-docs flags the path if it is removed
- 2026-12-12 | W6 | W6b1: `ux-writing` keeps its "Compatible with" line, its
  readability tools and the rest of its body; the `ux-writing` and
  `orwell-writing` descriptions keep their trigger words and drop the sentences
  that list contents | only the ChatGPT note and the links to files that were
  not copied had to go, and "Includes ... reference materials" was no longer
  true
- 2026-12-12 | W6 | W6b1: `.prettierignore` excludes every skill folder
  (`.agents/skills/*/`), copied and original, but not `.agents/skills/README.md`
  | a diff of a copied skill against its pinned commit then shows only the local
  changes; original skills keep one-line descriptions (W6a); the README is an
  ordinary doc. W6b2's four skills follow this, and its README is formatted on
  commit and checked by `format:check`
- 2026-12-12 | W6 | W6b1: left as they are: `tdd`'s "call the Skill tool" (it
  names one tool's feature but points at `codebase-design`, which is in the
  set), ponytail's `/ponytail` level command, the ADR wording in `tdd` and
  `diagnosing-bugs`, and every `frontend-design` file, so no Apache-2.0 change
  notice is needed | the brief keeps each skill's meaning and changes only what
  the S0 adaptations need
- 2026-12-12 | W6 | W6b2: `docs/workflow.md` names the nine skills at existing
  steps, with no new step and no renumbering: `product-definition` under Unclear
  requests, `diagnosing-bugs` in change-loop step 2, the area skills in step 3 |
  `deslop` and `independent-review` cite "Change loop, step 6" and
  `plan-a-change` cites steps 5 to 8, so renumbering would break them; step 3 is
  where the code these skills shape is written
- 2026-12-12 | W6 | W6b2: `product-definition` keeps each template's guidance
  text above the answer, and a section that does not apply becomes one "Not
  needed" line once the user agrees | `product/README.md` settles neither; the
  guidance still helps whoever edits the file later, and the gate checks only
  the markers
- 2026-12-12 | W6 | W6b2: the examples in the four skills (an accent colour, a
  sign-up journey, an `invoice_sent` event, a question round for an invoicing
  product) show the procedure and are not added to the code | the brief asks for
  skills, not demo code; the colour's build and contrast and the event list's
  type test were checked in scratch copies
- 2026-12-12 | W6 | W6b2: the README table lists the skills in the order of
  section 6 with full commit hashes; the nine originals read "original", MIT and
  "n/a", as nothing was copied; `orwell-writing` reads "the template owner's own
  skill" with its two changes (owner and harness references removed in S0,
  description cut in W6b1) | the brief asks for "none" only where a copied skill
  has no change; a refresh needs the exact commit, as `THIRD_PARTY_NOTICES.md`
  gives it
- 2026-12-12 | W6 | W6b2: the README cites the research doc by section (Skills
  and always-loaded rules), not by its lines 79 and 82-83 | line numbers drift
  when the doc changes, the docs cite other docs by section, and check-docs
  reads a `:82-83` suffix as no path, so the citation would go unchecked
- 2026-12-12 | W6 | W6b2: `THIRD_PARTY_NOTICES.md` gets one clause pointing to
  `.agents/skills/README.md` for the per-skill changes, and nothing else | W6b1
  proposed it once the README existed; the list of changes then lives in one
  place
- 2026-12-12 | W7a | The clean install also removed every other ignored output
  (`.next`, `coverage`, `test-results`, `next-env.d.ts`, `tsconfig.tsbuildinfo`,
  `.husky/_`), not only `node_modules` | a fresh clone has none of them, so the
  gates must pass without an earlier build's output
- 2026-12-12 | W7a | The fresh session ran under `env -i` with only `HOME`,
  `PATH`, `SHELL`, `TERM`, `LANG` and the sandbox's proxy and CA variables | the
  inherited environment carries this cloud session's IDs, messaging socket and
  ingress settings, so the child would not be a fresh session and could disturb
  the running one; `claude auth status --json` in the clean environment ->
  logged in (OAuth), so no login step was needed
- 2026-12-12 | W7a | Three flags beyond the brief's: `--no-session-persistence`,
  `--output-format stream-json --verbose` and `--debug-file` | the init event
  and the debug log are the session's own record of the skills it loaded and of
  the folder it loaded them from, and no transcript is left behind; none of them
  changes skill discovery
- 2026-12-12 | W7a | AC-6 rests on the init event and the debug log, not on the
  model's reply, and the session was not run again | with `--tools ""` the reply
  named no skill (it wrote tool calls as text); the run did not fail, and a
  second run with the Skill tool would break the brief's "no tools"
- 2026-12-12 | W7 | Fix 1a: `check:tests` defaults to `origin/staging`; the test
  fixtures name `origin/staging` as the default base instead of `origin/main` |
  plan section 4 runs the check against the base branch, branches start from
  `staging` (`docs/workflow.md`), and CI passes `--base`, so only local runs
  change (ruling 13)
- 2026-12-12 | W7 | Fix 1a: AGENTS.md DoD intro cut to one line ("details:"),
  and item 5 reads "Lint, types, format clean" | the precedence line, two index
  entries and the two-line `frontend-design` entry put AGENTS.md at 151 lines;
  check-docs allows 150
- 2026-12-12 | W7 | Fix 1a: DoD item 10 lists conventions among the reviewer's
  checks | item 2's new evidence relies on the review's convention check, which
  fix agent 1b adds to `independent-review` (ruling 7)
- 2026-12-12 | W7 | Fix 1a: phase 3's fresh review gets the plans and the
  release diff, not the authors' notes (was "only") | matches DoD item 10 as
  ruling 11 words it
- 2026-12-12 | W7 | Fix 1a: `docs/git-and-ci.md` Pull requests also points to
  the push rule instead of restating it | the same file as finding 2's lines
  4-7; a rule lives once
- 2026-12-12 | W7 | Fix 1a: change loop step 8 keeps "Commit each logical step
  (below)" and its `docs/git-and-ci.md` pointer | finding 49's text dropped
  both; only the order was in question
- 2026-12-12 | W7 | Fix 1a: ADR-001 and ADR-002 keep the date 2026-03-15 and
  lose the revised note; ADR-002's hand-copied variables stay an option only |
  ruling 50; this replaces the W4 decision to mark them revised
- 2026-12-12 | W7 | Fix 1a: the start routine in `docs/context-and-memory.md`
  gains step 4 (gotchas), so picking a task is step 5 | no doc cites those step
  numbers (`git grep`)
- 2026-12-12 | W7 | Fix 2: the `ux-writing` description also drops
  "user-centered" and "(microcopy)" | the ruled swap alone left it at 417
  characters; the limit is 400
- 2026-12-12 | W7 | Fix 2: analytics step 4 is rewritten whole, so "the first"
  and "the second" name the consent and the no-consent test | finding 35's
  sentence refers to the two tests by order
- 2026-12-12 | W7 | Fix 2: the feature request template uses square-bracket
  placeholders, such as [persona] and [how it recovers] | GitHub treats a word
  in angle brackets as an HTML tag and does not show it in a filed issue
- 2026-12-12 | W7 | Fix 2: `bug_report.md` keeps Critical, High, Medium and Low
  | the glossary's Severity entry maps them to SEV1 to SEV4 in order (ruling
  26), so the template needs no change
- 2026-12-12 | W7 | Fix 2: `infra/README.md` says the production build reads
  `PROD_` secret names today | ruling 7 asks for one set of names; naming
  today's difference shows what to align
- 2026-12-12 | W7 | Fix 2: the Claude Code bullet says issue 31005 "was still
  open", with the source's date | the issue can close; a dated past tense stays
  true
- 2026-12-12 | W7 | Fix 3a, D1: check-tests also excuses a deleted test whose
  base version imports at least one `@/modules/<name>`, when no file is left
  under `src/modules/<name>/` for any of them; imports outside `@/modules/` do
  not count | it ends the dead end in `docs/start-a-new-project.md` step 6,
  where removing the demo module and its test failed check:tests, and it does
  not excuse a test of code that stays: a test is still reported when any module
  it imports stays, or when it imports none
- 2026-12-12 | W7 | Fix 3a, rulings section T: two assertions changed first, as
  the red step of their rulings: the plans test now expects the home-path rule
  (S10), and the edge test for a skills folder without `SKILL.md` now expects a
  finding (S6); fixtures only, their assertions unchanged: the scanned-files
  test lists the folders it skips in a `.gitignore` (S8), and the skill fixtures
  name their skills in an `AGENTS.md` Skills list (S6) | they encoded behaviour
  the rulings changed, so they are requirement changes, not failing tests edited
  to get green (AGENTS.md MUST NOT); no test case was deleted
- 2026-12-12 | W7 | Fix 3a, D1: a module is gone when no file git lists
  (tracked, or untracked and not ignored) is on disk under
  `src/modules/<name>/`, in the same working tree check-tests compares with the
  merge-base; imports are read from the base version with comments stripped; a
  renamed module folder counts as gone | the ruling says gone at HEAD; a module
  renamed together with its test deleted is left to review (DoD 10), as an owner
  question
- 2026-12-12 | W7 | Fix 3a, S2: a member marker is `.skip(`, `.todo(`, `.only(`
  or `.fixme(` anywhere, as before, or `.skip.` and the like inside a chain that
  starts with `it`, `test` or `describe`; a constant for `.skipIf` and `.runIf`
  also covers `null`, `undefined` and string literals | `state.todo.title` in a
  test is not a marker; a string or `null` is as constant as `true`
- 2026-12-12 | W7 | Fix 3a, S6: the list findings use a new rule, `skill-list`,
  on `AGENTS.md`; a folder without `SKILL.md` uses `skill`; a name is the first
  backticked token of a top-level item under `## Skills`; with no `AGENTS.md`
  the list is not checked, and with no Skills section every skill is reported |
  the rule name points to the file to fix; the intro line's
  `.agents/skills/<name>/SKILL.md` is not an item; fixtures without `AGENTS.md`
  test other rules
- 2026-12-12 | W7 | Fix 3a, S8: outside a git checkout check-docs stops with the
  git error and exit 2, with no fallback walk | the ruling allows no walk of
  ignored files, and exit 2 is the scripts' code for a usage or git error
- 2026-12-12 | W7 | Fix 3a, S11: a value the reader flags (an open quote, a
  colon) still yields its text, and flow (`[`, `{`) and block (`|`, `>`) values
  are not checked for colons | one mistake gives one finding, not a second "has
  no description"; YAML allows a colon in those forms
- 2026-12-12 | W7 | Fix 3a, S12 (a): `don't` also counts with a typographic
  apostrophe, and `do not` with any whitespace between the words | the same rule
  word in another spelling
- 2026-12-12 | W7 | Fix 3a, S14: a range with no dots (`--range HEAD`) is still
  accepted | the ruling rejects only a leading `-` and an empty side of `..` or
  `...`
- 2026-12-12 | W7 | Fix 3a, S15: knip needs no entry list for `scripts/`, and
  three more exports lost `export` (`TOKENS_DIR`, `referenceOf`, `headingOf`) |
  the package.json scripts and the tests reach every script; the ruling asks to
  remove any export knip reports once the ignore goes
- 2026-12-12 | W7 | Fix 3a follow-up (a): a module counts as gone only when no
  file is left under `src/modules/<name>/` and the compared diff
  (`git diff --name-status -M <merge-base>`) has no rename whose source is under
  that folder; this replaces the earlier line that let a renamed folder count as
  gone | `git mv` of a module plus deleting its test passed check:tests, which
  excused a test of code that stays; a module rebuilt from its old files with
  less than half of each kept still reads as deleted, as git sees it
- 2026-12-12 | W7 | Fix 3a follow-up (b): check-tests and check-docs resolve the
  checkout's top folder with `git rev-parse --show-toplevel` from the working
  folder before they list or compare files; outside a checkout both still stop
  with git's error and exit 2 | run from `src/`, check-tests passed a deleted
  test whose module stayed and did not see `vitest.config.ts`, and check-docs
  took `docs/` for the repository
- 2026-12-12 | W7 | Fix 3a follow-up (c): `Merge branches` takes any suffix
  after its quoted names, as `Merge branch` does; `Merge commit` takes a short
  or full SHA and an optional ` into <branch>`; `Reapply` needs a closed quote,
  as `Revert` does | git 2.43 writes ` into <branch>` when the branch is not the
  default, and writes the SHA as it was typed
- 2026-12-12 | W7 | Fix 3b, A4: row 174's check now has a second rule for
  dynamic imports: `no-restricted-syntax` reports an `import()`, which
  `next/dynamic` uses, whose path matches any pattern of the import rule |
  `no-restricted-imports` sees only import and export declarations
- 2026-12-12 | W7 | Fix 3b, S5 (5): row 176's numeric style lengths are checked
  by ESLint, in inline JSX `style` objects only: a non-zero number literal for a
  length key (padding, margin and inset keys, width, height, min and max keys,
  top, right, bottom, left, gaps, fontSize, letterSpacing, border widths and
  radii, outlineWidth, outlineOffset); style objects declared outside JSX are
  not checked (owner follow-up) | a line regex cannot tell a style object from
  image metadata such as `width: 1200`; React leaves lineHeight, flex, opacity,
  zIndex, fontWeight and order unitless
- 2026-12-12 | W7 | Fix 3b, T (1): the check-ui test "scans only .ts, .tsx and
  .css files" became "scans JavaScript, TypeScript and CSS files, not Markdown"
  and expects findings in `.cjs`, `.js`, `.jsx`, `.mjs`, `.mts` and `.ts` and
  none in `.md`; that change was the red step of S5 (1) | the ruling changed the
  behaviour the assertion encoded; no other existing assertion changed
- 2026-12-12 | W7 | Fix 3b, T (2): `boundaryRules()` builds one
  `no-restricted-imports` and one `no-restricted-syntax` entry per file scope
  (any file, the icons folder, each module depth, index files), so the barrel,
  `import()` and style selectors stay in force together; fixtures show two
  messages on an index file and on a `.tsx` file | in flat config a later block
  that sets the same rule replaces the earlier options for that file
- 2026-12-12 | W7 | Fix 3b, A1: a relative path that leaves a module is checked
  in the module's folder and up to five folders below it (`MODULE_DEPTH` 6);
  deeper files are not checked. A relative path to another module's index
  (`../modules/feedback`) stays allowed, as `@/modules/feedback` is | a glob
  cannot measure depth, so each depth is a block; the index is the module's
  public interface either way
- 2026-12-12 | W7 | Fix 3b, S5 (2): a named colour is any of the 148 CSS names,
  in any case, as a whole word, in the value of a property that takes a colour:
  every `*-color` and `*Color` key, a custom property with `color` in its name,
  background and background-image, border and its sides, outline, fill, stroke,
  text-decoration, column-rule, box-shadow and text-shadow; or in a Tailwind
  arbitrary value `-[<name>]`. A value ends at `;`, `,`, `}` or `]` outside
  strings and parentheses; `url(...)` is skipped, and so is a TypeScript union
  such as `"red" | "blue"` | the ruling names a minimum; the shorthands and
  shadows carry colours too; a union is a type, not a value. SVG attributes in
  JSX (`fill="red"`) are not checked
- 2026-12-12 | W7 | Fix 3b, S5 (3): the rule id stays `raw-px` for every
  absolute unit; its message reads "raw absolute length" and its fix names the
  seven units | the docs and the design-system skill name the id
- 2026-12-12 | W7 | Fix 3b, S5 (4): `--font-<name>` skips names that start with
  `weight`, `size` or `style`, and `--font-family` stays with the `font-family`
  pattern; a value that starts with `var(` passes, as it does for `font-family`
  | a size, weight or style is not a font stack, and one finding per declaration
- 2026-12-12 | W7 | Fix 3b, S7: `.gitattributes` at the root holds
  `* text=auto eol=lf`; `git add --renormalize .` changed no file; whether the
  test suite's POSIX assumptions hold on Windows is not verified (owner
  follow-up) | the checks and hooks read files line by line and expect LF
- 2026-12-12 | W7 | Fix 3b, A6: CODEOWNERS also gives `prettier.config.js` to
  the team lead, beside the reviewer's nine files; `.gitattributes` stays with
  the default owner; the owner column is realigned for the longer names |
  format:check reads both Prettier files; `.gitattributes` is not a check config
- 2026-12-12 | W7 | Fix 3b, D2: the phase 1 gate stays "user sign-off", as in
  `AGENTS.md`; the merge into `staging` follows it, and How the phases run says
  a gate closes with that merge | `AGENTS.md` is out of scope here and wins over
  the development plan
- 2026-12-12 | W7 | Fix 3b, D4: tdd line 24 reads "For a seam that neither
  names, ask the user first, with a one-line note on what the seam catches and
  what it misses." | the reviewer's wording was an example; one seam, one note,
  the same rule as line 22
- 2026-12-12 | W7 | Fix 3b follow-up (b): `src/content/strings.ts` is not
  checked for raw colours, lengths or font stacks; the banned-phrase rule still
  reads it, and every other file in `src/content/` keeps all the rules | plan
  row 176's first clause is about styling values, and a measurement in copy,
  such as "a 30cm board" or "a 4pc set", is not one
