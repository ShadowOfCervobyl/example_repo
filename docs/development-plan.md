# Development plan

The master plan for a project made from this template: six phases, what each
produces, and the gate that ends it. `AGENTS.md` states each phase and its gate
in one line; this file says what they need. If the two disagree, `AGENTS.md` is
right and this file gets fixed.

Set up the repository before phase 0: `docs/start-a-new-project.md`.

## How the phases run

- A phase starts after the previous gate. When a gate passes, record it in
  `docs/memory/progress.md` (the phase, the date, who signed off) and review the
  roadmap and metrics with the user, as `product/README.md` asks.
- Start each phase in a fresh session (`docs/context-and-memory.md`).
- Work inside a phase follows `docs/workflow.md`: modes, plan files, branches
  and commits.
- Phases 2 to 5 repeat for each release. A change to what the product is goes
  back to the phase 0 docs it touches, with a record in `product/decisions/`. A
  change to how it is built goes back to the phase 1 artifacts, with an ADR in
  `tech/decisions/`.

## Phase 0: Define

Settle what to build, for whom, and how to tell it works, before any code. The
user decides; the agent asks, proposes and writes (skill `product-definition`).

Artifacts:

- The `product/` files in the order `product/README.md` gives, from
  `product/vision-and-strategy.md` to `product/roadmap.md`.
- Kept open throughout: `product/assumptions.md`, `product/open-questions.md`,
  and a record in `product/decisions/` for each product decision.
- The Project terms table in `docs/glossary.md`, from the core entities in
  `product/prd.md`.

Steps:

1. Fill the files with the user as `product/README.md` (How to fill them) says.
   Never invent an answer to clear a `TODO(phase-0)` marker.
2. `npm run check:docs -- --gate=product` lists the markers still open, with
   file and line.
3. When only the marker in `product/README.md` (Sign-off) is left, the user
   reads the docs and signs off there.

Gate: user sign-off and `npm run check:docs -- --gate=product` clean (no
`TODO(phase-0)` left).

## Phase 1: Architect

Turn the product docs into technical decisions and the foundations every slice
builds on. Each decision is recorded before code depends on it. Phase 1 is one
Planned change: its plan file in `docs/plans/` lists the artifacts below as
tasks.

Artifacts:

- Stack ADR: the default stack is in `tech/tech-stack.md`. Each row of its
  "Chosen in phase 1" table that the product needs gets an ADR in
  `tech/decisions/`, from `tech/decisions/adr-000-template.md`. A different
  stack, such as React Native for a mobile app, replaces the default through an
  ADR.
- Module map: the first rows of the Module map in `tech/architecture.md`, from
  the core entities in `product/prd.md` (skill `codebase-design`).
- Data model: `tech/data-model.md`, and `tech/api-spec.md` when the app has
  endpoints or server actions.
- Design-system foundation, as `design/design-workflow.md` (When) describes: the
  brand intent in `product/brand.md` becomes tokens in `design/tokens/` (built
  with `npm run tokens:build`), the contrast pairs in `design/design-system.md`
  are rechecked, the first shared components exist (`design/components.md`), and
  each critical journey in `product/prd.md` has a flow in `design/ux-flows/`.
  Skill `design-system`.
- Tracking plan: the metric-to-event map in `product/metrics.md`, checked
  against the chosen analytics provider and its consent rules
  (`docs/analytics.md`, skill `analytics-tracking`).
- CI and environments: the environments, deploys and monitoring tools in
  `infra/README.md`; the CI jobs in `docs/git-and-ci.md`; the budgets in
  `tech/performance.md`; the branch rulesets from `docs/start-a-new-project.md`
  in place. Deploys stay off until the host is chosen (`infra/README.md`).

Much of phase 1 is on the approval list in `docs/guardrails.md` (packages,
schema, auth, CI, environment variables); the phase 1 plan asks for each.

Gate: user sign-off.

## Phase 2: Build

Build the release in vertical slices, test first. A slice is one user story from
`product/user-stories.md`, end to end: screen, module, data, copy, events and
tests. It works on its own, so it can be reviewed and shipped alone. Take
stories in the order of the Now list in `product/roadmap.md` and the priorities
in `product/prd.md`.

For each slice:

1. Plan it: a Planned change with a plan file, or a Small change when one
   sentence says it all (`docs/workflow.md`). The plan names the story
   (`US-<nnn>`), the test for each acceptance criterion and the events the slice
   fires.
2. Write the tests first, then the code (`docs/testing.md`, skill `tdd`). A
   critical journey gets a smoke spec with axe in `tests/e2e/`.
3. Build to the rules: module boundaries (`tech/architecture.md`, Boundaries and
   their checks), code and naming (`docs/coding-standards.md`,
   `docs/naming.md`), tokens and components (`design/design-system.md`,
   `design/components.md`), accessibility (`design/accessibility.md`), copy in
   `src/content/strings.ts` written to `product/voice-and-tone.md`, typed events
   (`docs/analytics.md`), security (`tech/security.md`), and `tech/seo.md` for
   public pages.
4. Check every item of `docs/definition-of-done.md` and report the evidence.

Gate: each slice meets the DoD.

## Phase 3: Verify

Check the release as a whole: every slice since the last release, together.

- `npm run verify:full` exits 0: the fast checks, integration tests, the e2e
  specs with axe and the production build.
- The lab budgets in `tech/performance.md` hold on the production build,
  measured as its Measuring section says.
- Real path: run the production build (`npm run build`, then `npm run start`)
  and walk every critical journey in `product/prd.md` as a user would, on each
  surface the release covers. Record how it ran, the steps and what you saw.
- Fresh review: a reviewer with fresh context gets the plans and the release
  diff only, and answers the review question in `tech/security.md` (Review);
  skill `independent-review`. Each finding is fixed or recorded with its reason.
- Before the first production release, the pre-launch checklist in
  `docs/checklists/`.

A failure goes back to phase 2 as a fix, with a regression test first.

Gate: all pass.

## Phase 4: Sign-off and commit

The user accepts the release on the evidence.

- Report each definition-of-done item with its evidence (report shape:
  `docs/workflow.md`): what is done, what is partial, what is open.
- The user signs off. Record their approval, quoted or linked, in
  `docs/memory/progress.md`.
- Everything is committed on its feature branch with conventional messages and
  the hooks on. Nothing is pushed yet.

Gate: the user signs off; the work is committed.

## Phase 5: Launch and learn

Release when the user says, then learn from real use.

1. Release: push the branches, open the pull requests into `staging`, check the
   release on staging, then promote `main` and tag it (`docs/git-and-ci.md`,
   `infra/README.md` "Releasing to production").
2. After the deploy, walk the critical journeys on production and watch errors
   and budgets (`infra/README.md` Monitoring, `tech/performance.md` Measuring).
   Public pages: the checks in `tech/seo.md` (Checking).
3. Review the metrics with the user as `product/metrics.md` (Review) says.
4. Record what you learned: confirmed or broken assumptions in
   `product/assumptions.md`, the next bets in `product/roadmap.md`, and a
   product decision for each change of direction.
5. Prune the memory files for the released work (`docs/context-and-memory.md`).

Gate: metrics reviewed.

The next release starts again at phase 2, or earlier when step 4 changed what to
build or how.

## Project types

- Landing page: phase 0 skips what `product/README.md` (Project types) lists;
  phase 1 is short (no data model or API unless a form or checkout needs one)
  but sets up SEO (`tech/seo.md`) and the conversion events.
- Mobile app: the stack ADR follows the Mobile app section of
  `tech/tech-stack.md`; tokens, copy and event types carry over, and the real
  path runs on a device.
- Full product: `product/prd.md` names the surface of each capability and
  journey (web app, mobile app, email); slices and smoke specs follow those
  surfaces.
