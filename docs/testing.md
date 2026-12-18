# Testing

How tests are written and run here, and what stops anyone from weakening them.
`AGENTS.md` states the rules; item 3 of the Definition of done
(`docs/definition-of-done.md`) says when the tests are enough. File and test
names: [naming.md](naming.md).

For parallel local work set E2E_PORT to an unused port, for example 41693.
Playwright always starts a fresh build. Never reuse another project's server.

## Test first

Every behaviour change starts with a failing test:

1. Take the next acceptance criterion from the story or the plan.
2. Write a test for its happy path. Run it and watch it fail for the reason you
   expect; keep the failure message, it is evidence for done.
3. Write the least code that makes it pass, then tidy the code with the tests
   green.
4. Do the same for each of its edge cases: empty, missing or malformed input;
   limits and the values next to them; an error from a service it calls; a user
   who may not do it.

The skill `tdd` takes you through this loop one test at a time.

## Bugs

Before fixing a bug, write a test that reproduces it and fails on the current
code (`AGENTS.md`). The fix makes it pass, and the test stays so the bug cannot
come back unseen. The skill `diagnosing-bugs` helps find the cause first.

## Kinds of test

| Kind             | Where                                                                        | Covers                                                                                              |
| ---------------- | ---------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| Unit             | next to the code, in `src/`, `scripts/` and, for config files, the repo root | one function, hook or component and its edge cases                                                  |
| Integration      | `tests/integration/`                                                         | modules working together through their public APIs; route handlers and server actions; access rules |
| End-to-end smoke | `tests/e2e/`, one spec per critical journey, tagged `@smoke`                 | the journey in a real browser, with axe inside                                                      |

- A unit test sits next to the file it tests, in a module or a shared folder
  alike (`tech/architecture.md`, Modules).
- Integration tests reach a module only through `@/modules/<name>`. Every
  protected endpoint has the two-user access test from `tech/security.md`
  (Access control): user B asking for user A's record gets 403 or 404.
- Vitest has two projects in `vitest.config.ts`, `unit` and `integration`, and
  each fails when it finds no test. `npm run test` and the coverage run take the
  unit tests only. Integration tests run in `npm run verify:full` and in CI, so
  the fast checks need no database or other service.
- Tests that need a database run against a local or CI database with the
  migrations applied, never against staging or production.
- The critical journeys are listed in `product/prd.md`. Each smoke spec walks
  its journey and calls `expectNoAxeViolations` from `tests/e2e/axe.ts` after
  each step that changes the page; the tags and the zero-violation rule are in
  `design/accessibility.md` (How it is checked).
- Playwright runs the specs in Chromium against the production build: it runs
  `npm run build`, then `npm run start` on port 3100 (`playwright.config.ts`).
  It uses the Chrome that `CHROME_PATH` names when that is set, and otherwise
  its own Chromium (`npx playwright install chromium`).
- Stop `npm run dev` before `npm run test:e2e` or `npm run verify:full`: their
  `next build` replaces the `.next` folder the dev server uses.

## Writing tests

- Test behaviour through the public interface: what a caller or a user sees, not
  private functions or internal state. A refactor that keeps the behaviour keeps
  the tests green.
- One behaviour per test, laid out as arrange, act, assert.
- Find elements the way a user does: by role and accessible name (`getByRole`),
  then by label or text. A `data-testid` is the fallback when no role fits
  (`design/components.md`).
- Build test data with builders (`buildUser()`) that fill every required field,
  so a test sets only the fields it is about.
- Mock only what the code does not own: the network, the clock, randomness and
  third-party services. Never mock the unit under test. Restore mocks after each
  test.
- Tests do not depend on each other, on their order or on the real time.

## Coverage

`npm run test:coverage` runs the unit tests and measures lines, branches,
functions and statements over every file in `src/**` and `scripts/**`, tested or
not, and fails when any of the four is below 80% (`vitest.config.ts`). Test
files, type-only files and the generated `src/styles/tokens.ts` are left out. CI
runs the same thresholds (`docs/git-and-ci.md`, CI).

Coverage shows what no test runs. It does not show that the tests check the
right thing, so it never replaces a test per acceptance criterion.

## Never weaken a test

`AGENTS.md` forbids editing, skipping or deleting a failing test you think is
wrong; `docs/guardrails.md` (When a test seems wrong) says what to do instead.
Checks back the rule:

- `npm run check:tests` reports, in any test file: `.skip`, `.only`, `.todo` and
  `.fixme`, also inside a chain such as `it.skip.each`; `.fails` and `.fail` on
  an `it`, `test` or `describe` chain; `.skipIf` and `.runIf` with a constant
  (`true`, `false`, a number, `!0`) instead of a condition; the test-context
  `skip()`; and the `xit`, `xdescribe` and `xtest` forms. Against the merge-base
  with `origin/staging`, where feature branches start, it also reports any
  coverage threshold that was lowered or removed, and every deleted test file
  unless a code file with its name (`button.tsx` for `button.test.tsx`) was
  deleted with it, or the test imported at least one `@/modules/<name>` and
  every module it imported that way (`src/modules/<name>/`) is gone: no file is
  left in its folder, and git paired none of its files with a new path. A
  renamed module keeps its tests; point them at the new name. A test renamed to
  a name that is not a test counts as deleted; git sees a rename only when at
  least half of the content is unchanged. It runs in `npm run verify` and in CI,
  which passes the base of the change instead (`docs/git-and-ci.md`, CI). A
  manual CI run, or the first push of a branch, compares with where `HEAD`
  leaves `main` (`docs/git-and-ci.md`).
- `npm run check:tests` compares whole test files, markers and thresholds. A
  case removed or weakened inside a test file is caught in review
  (`docs/definition-of-done.md`, item 10), which gets the diff.
- A focused test (`.only`) fails the run when the `CI` variable is set: Vitest
  (`allowOnly`) and Playwright (`forbidOnly`) both refuse it.
- A threshold is a quality gate: lowering one to get green is never allowed, and
  any other change needs the user's yes (`docs/guardrails.md`, Ask before you
  change).

## Commands

| Command                    | Runs                                                 |
| -------------------------- | ---------------------------------------------------- |
| `npm run test`             | the unit tests once                                  |
| `npm run test:watch`       | the unit tests on every save                         |
| `npm run test:coverage`    | the unit tests with coverage and its thresholds      |
| `npm run test:integration` | the tests in `tests/integration/`                    |
| `npm run test:e2e`         | every Playwright spec in `tests/e2e/`                |
| `npm run test:e2e:smoke`   | the specs tagged `@smoke`                            |
| `npm run test:e2e:ui`      | the e2e specs in Playwright's UI mode, to debug them |
| `npm run verify`           | the fast checks, with coverage and `check:tests`     |
| `npm run verify:full`      | verify, then the slow checks (`AGENTS.md`, Commands) |

Run `npm run verify:full` before closing any change (`docs/git-and-ci.md`,
Hooks).

## Acceptance evidence

For each criterion write one public behavior test, run it and capture the
expected failure. Implement only enough for green. Refactor with tests running.
Exercise boundary and failure cases, retries, permissions and empty states as
applicable. A bug requires reproduction first. Record suite counts, current
revision and real-path evidence. No skipped required tests. Verify the failure
of a deliberately broken fixture before trusting a new guard.

## Windows portability

Use a checkout with symlinks enabled and LF line endings. On Windows configure
Git with `git config core.symlinks true` and `git config core.autocrlf false`
before checkout. Run `npm run skills:check` and
`npm run test -- scripts/check-tests scripts/lib/files scripts/repo-skills scripts/onboarding`
for path, skill and test guard regressions. Temporary Git fixtures must use
Git's portable null path to suppress user configuration. Node's Windows device
spelling fails in Git for Windows.

## GAM QA for every behavior change

QA is part of the working agent’s GAM loop. The PM reviews the completed
feature. Only the prompt initiator accepts it.

1. Before coding, preserve the request, actor, purpose, scope and exclusions.
   Convert each criterion into observable examples. Draw a state table with
   current state, event, role, guards, next state, visible outcome and durable
   effects. Trace entry, branches, exits, recovery and return visits. Include
   alternate roles, first use, existing data, navigation back, refresh, undo and
   cancellation. Ask the initiator about unspecified outcomes.
2. Enumerate applicable input groups and transitions. Test missing, malformed,
   empty, zero, duplicate and oversized values. Check lower and upper limits and
   their neighbors. Cross permissions with resource state and write decision
   tables for interacting conditions. List unreachable paths and justify them.
   Report every reachable path lacking evidence as blocked. Unlimited
   combinations cannot be certified by a coverage percentage.
3. Start with a failing test. Use unit tests for decisions and invariants,
   integration tests for persistence and contracts, and isolated end-to-end
   tests for real critical journeys. Assert what users observe and what is
   stored, sent or deliberately left untouched. Prefer observable roles and
   stable assertions over sleeps. Verify keyboard, zoom, reduced motion and
   assistive technology where relevant. Run automated accessibility checks plus
   manual review.
4. Exercise failure and recovery with local controlled doubles. Simulate denied
   access, timeouts, missing results, interrupted saves, repeated submissions,
   concurrency and delayed responses. Confirm useful error messages, bounded
   retries, no duplicate effects, no data leakage, and safe resumption. Never
   affect live systems. Preserve negative permission cases and rerun mandatory
   defensive checks. Missing security evidence or findings block even when the
   initiator declines optional changes.
5. For each bug, first reproduce the failure. Keep the red-to-green regression
   case, recheck adjacent paths and run the full suite. Triaging a flaky test
   means recording the environment, timing and reproducible cause. No silent
   retries, reduced thresholds, disabled assertions or skipped branches.
6. Maintain a matrix for the PM with criterion ID, reachable path, test ID,
   kind, expected and actual effects, result, execution environment and
   reproducible evidence. Each criterion needs a successful path and all listed
   transitions need evidence. Cover happy, unit, integration, journey, boundary,
   failure, recovery, regression and security across the feature. Count each
   named test once. If a level seems inapplicable, find the equivalent
   observable behavior or resolve scope with the initiator. Never fabricate a
   pass.

For example, saving a bookmark should create one record, remain visible after
reopening and leave existing state unchanged after denial. A delayed response
followed by a retry must still produce only one record. Verify each claim
independently. See scripts/ci/test_feature.py for a synthetic record and
docs/agent-gates.md for the PM handoff.
