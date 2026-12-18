# Definition of done

Work is done when all 14 items below hold. `AGENTS.md` lists the titles and the
pull request template repeats them as a checklist. The titles are the same, in
the same order, in all three files; `npm run check:docs` compares them.

A changed task stays pending until the prompt initiator accepts the working
result and the exact reviewed changes are committed locally. Permission to
start, a green pipeline or a push cannot substitute for acceptance. A read-only
answer creates no files or empty commit. A delegate reports its evidence to the
parent, who owns final closure.

Report the evidence for each item: the command you ran and its result, or the
file and line that shows it. If an item does not apply, say so and why (a change
with no user-facing part fires no new events, for example).

1. **Built to plan.** The change does what the approved plan says (for a small
   change, its one sentence) and stays inside that scope; every acceptance
   criterion is met, and a small change's sentence is its criterion. Evidence:
   each criterion with the test, check or observation that shows it.
2. **Conventions followed.** Files sit where the structure puts them and follow
   `docs/coding-standards.md`, `docs/naming.md` and the rules in `AGENTS.md`.
   Demonstrate compliance with the master development plan, GAM, every repo
   skill and all applicable task skills. List the chosen skills and their
   evidence. Evidence: `npm run verify` passes (lint covers size and import
   rules, check:docs covers doc names and paths, check:ui covers raw design
   values), and the independent review found no convention finding.
3. **Tests first.** Each behaviour change starts with a test that fails for the
   right reason, then passes: the happy path and edge cases of every acceptance
   criterion, a regression test for every bug, and unit, integration or e2e
   tests as the change needs (`docs/testing.md`, skill `tdd`). Evidence: the red
   run with its failure message, then the green run.
4. **Verify passes.** Run `npm run verify:full` on the final tree, plus all
   selected platform suites and required CI checks. Every test must pass. Report
   counts and revision. A failing, skipped, empty, blocked or unrun required
   suite leaves work pending. Recheck after changes.
5. **Clean and lean.** Complete the duplicate and artifact check in
   `docs/workflow.md`. Compare status with the starting state, remove your
   unnecessary artifacts and preserve other work. Lint, types and format are
   clean; no lint rule is disabled and no threshold lowered; no design value is
   hard-coded. `deslop` has been run on the code, the copy and the docs; the
   code follows `ponytail` (no code that a smaller change would avoid).
   Evidence: the verify run, and a diff with no `eslint-disable`, no lowered
   threshold and nothing left that ponytail or deslop would remove.
6. **Works on the real path.** The app ran and the change was seen the way a
   user meets it, not only through tests. Evidence: how it ran (command, URL or
   device), the steps taken and what was seen (output or screenshot).
7. **Docs updated.** Every affected guide, decision, skill, test instruction and
   operating procedure is updated and agrees with `AGENTS.md`;
   `npm run check:docs` passes; each decision has an ADR in `tech/decisions/` or
   a product decision in `product/decisions/`. Evidence: the docs in the diff
   and the check:docs result.
8. **Events and budgets hold.** The events planned in `product/metrics.md` fire
   with their typed payloads; accessibility (WCAG 2.2 AA,
   `design/accessibility.md`) and performance budgets (`tech/performance.md`)
   hold. Evidence: the event tests, the axe smoke specs and, for user-facing
   changes, the Lighthouse values against the budgets, from DevTools or from the
   CI lighthouse job (`tech/performance.md`, Measuring).
9. **Secure.** No secrets in code, history or logs; inputs are validated at each
   trust boundary; `npm audit --audit-level=low` reports no advisory at any
   severity (`tech/security.md`). Evidence: the gitleaks result in verify, where
   each input is validated (file and line), the audit summary.
10. **Independently reviewed.** A reviewer with fresh context, given the plan
    and the diff but not the author's notes, checked correctness, requirement
    gaps, tests, security and conventions (skill `independent-review`). Each
    finding is fixed or recorded with its reason. Evidence: the findings and
    what happened to each.
11. **Memory updated.** `docs/memory/progress.md` says what was done and what is
    next; `docs/memory/gotchas.md` holds anything that surprised you; follow-ups
    are recorded (`docs/context-and-memory.md`). Evidence: those files in the
    diff.
12. **Signed off.** The prompt initiator explicitly accepted the tested result.
    Reopen this gate if scope or behavior changes. Evidence: their approval,
    quoted or linked.
13. **Committed; pushed only when told.** Committed locally in the working
    checkout on a feature branch with a conventional message and the hooks on
    (never `--no-verify`); the push rule is in `AGENTS.md` (MUST NOT). Evidence:
    local commit SHA, final `git status --short` and the branch's `git log`, and
    the user's words for each step the push rule covers.
14. **Evidence for every claim.** The report pairs each claim with its evidence;
    anything unfinished, skipped or unverified is reported as partial. Evidence:
    the report itself.

## Additional evidence

Apply docs/agent-gates.md before work and at handoff. Require both reviewer
replies and every user decision for visual work. Security findings always block.
After acceptance verify the local integration branch and remove only the fully
merged local feature.

For features, GAM records the full test matrix under docs/testing.md. Require an
independent PM walkthrough against the original story and the prompt initiator’s
final acceptance. The PM cannot accept on the user’s behalf.
