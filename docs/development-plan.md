# Development plan

The master plan for a project made from this template: six phases, what each
produces, and the gate that ends it. `AGENTS.md` states each phase and its gate
in one line; this file says what they need. If the two disagree, `AGENTS.md` is
right and this file gets fixed.

Before phase 0 the creating agent must install and verify GitHub protections
using `docs/start-a-new-project.md`. Block work until verified.

Plan a higher version for every commit, including documentation. Follow
`docs/git-and-ci.md` before staging. Keep tests, alpha, beta and closed MVPs on
private 0.x versions. Reserve 1.0.0 for the first public production release.

## Every task

Follow the complete entry contract in `AGENTS.md`. At each decision update the
relevant project skills, docs and tests in the same change. A phase gate never
waives `docs/definition-of-done.md`. Require all tests green, real-path
evidence, hygiene, current documentation, a local commit and acceptance by the
prompt initiator before describing a change as done.

## How the phases run

- A phase starts after the previous gate. When a gate passes, record it in
  `docs/memory/progress.md` (the phase, the date, who signed off) and review the
  roadmap and metrics with the user, as `product/README.md` asks.
- A phase's gate closes when its branch is merged into `staging`. Opening and
  merging a pull request needs the user's word (`AGENTS.md`, MUST NOT), so after
  sign-off ask the user to open and merge the phase's pull request
  (`docs/git-and-ci.md`, Pull requests). The next phase branches from `staging`
  after that merge.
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
Phase 0 runs through `product-definition` on one branch from `staging`, without
a plan file; of the definition of done, items 4, 5, 7, 9 and 11 to 14 apply.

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
  Skill `frontend-design` proposes type, palette and layout options for the
  direction in `product/brand.md`, the user chooses, and skill `design-system`
  turns the choice into tokens.
- Tracking plan: the metric-to-event map in `product/metrics.md`, checked
  against the chosen analytics provider and its consent rules
  (`docs/analytics.md`, skill `analytics-tracking`).
- CI and environments: the environments, deploys and monitoring tools in
  `infra/README.md`; the CI jobs in `docs/git-and-ci.md`; the budgets in
  `tech/performance.md`; the branch rulesets from `docs/start-a-new-project.md`
  in place. Deploys stay off until the host is chosen (`infra/README.md`).

Much of phase 1 is on the approval list in `docs/guardrails.md`; the phase 1
plan asks for each.

Gate: user sign-off. Then ask the user to open and merge the phase 1 pull
request into `staging`; phase 2 branches from `staging` after that merge (How
the phases run).

## Phase 2: Build

Build the release in vertical slices, test first. A slice is one user story from
`product/user-stories.md`, end to end: screen, module, data, copy, events and
tests. It works on its own, so it can be reviewed and shipped alone. Take
stories in the order of the Now list in `product/roadmap.md` and the priorities
in `product/prd.md`.

Artifacts:

- Per slice: its plan file in `docs/plans/` (or a Small change's sentence), the
  tests and the code, a smoke spec with axe in `tests/e2e/` for a critical
  journey, its copy in `src/content/strings.ts` and its typed events.
- The slice's definition-of-done report with its evidence, and its pull request
  into `staging`.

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
5. When the slice meets the definition of done and the user says so, it goes
   through its pull request into `staging` (`docs/git-and-ci.md`, Pull
   requests), and `staging` deploys.

Gate: each slice meets the DoD.

## Phase 3: Verify

Check the release as a whole on `staging`: every slice merged since the last
release, together.

Artifacts:

- The `npm run verify:full` result on the `staging` commit, and the lab values
  against the budgets.
- The real-path record: the staging URL, the steps and what you saw.
- The fresh review's findings, each fixed or recorded with its reason.
- Before the first production release, the completed pre-launch checklist.

Steps:

- `npm run verify:full` exits 0 on the `staging` commit: the fast checks,
  integration tests, the e2e specs with axe and the production build.
- The lab budgets in `tech/performance.md` hold on the production build,
  measured as its Measuring section says.
- Real path: walk every critical journey in `product/prd.md` on the staging
  deploy as a user would, on each surface the release covers. Record the URL,
  the steps and what you saw.
- Fresh review: a reviewer with fresh context gets the plans and the release
  diff (`git diff origin/main...origin/staging`), not the authors' notes, and
  answers the review question in `tech/security.md` (Review); skill
  `independent-review`. Each finding is fixed or recorded with its reason.
- Before the first production release, the pre-launch checklist in
  `docs/checklists/`.

A failure goes back to phase 2 as a fix, with a regression test first.

Gate: all pass.

## Phase 4: Sign-off and commit

The user accepts the release on `staging`, on the evidence.

Artifacts:

- The release report: each definition-of-done item with its evidence.
- The user's sign-off, quoted or linked, in `docs/memory/progress.md`.

Steps:

- Report each definition-of-done item with its evidence (report shape:
  `docs/workflow.md`): what is done, what is partial, what is open.
- The user signs off the release on staging. Record their approval, quoted or
  linked, in `docs/memory/progress.md`.
- Every change, the phase 3 fixes included, is committed with a conventional
  message and the hooks on, and merged into `staging` through its pull request.
  Nothing reaches `main` yet.

Gate: the user signs off; the work is committed.

## Phase 5: Launch and learn

Release when the user says, then learn from real use.

Artifacts:

- `main` promoted to the signed-off `staging` commit, with its version tag.
- The production check: the critical journeys walked, errors and budgets
  watched.
- The metrics review with the user.
- What you learned, in `product/assumptions.md`, `product/roadmap.md` and
  `product/decisions/`, and the memory files pruned.

Steps:

1. Release: when the user says, promote `main` to the signed-off `staging`
   commit and tag it (`docs/git-and-ci.md`, Promote to main; `infra/README.md`,
   Releasing to production).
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

## Continuous checks

Apply docs/agent-gates.md in every phase. Add Semgrep to mandatory security
checks. Weekly skill drift requires review and never activates changes.
