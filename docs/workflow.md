# Workflow

How work moves from a request to a commit: the modes, unclear requests, the
session and change loops, branches, commits and the report. `AGENTS.md` states
the rules; this file explains how to follow them. Phases:
`docs/development-plan.md`.

## Modes

| Mode           | Use it for                                                                                           | What happens                                                                                                                           |
| -------------- | ---------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| Answer         | questions, explanations, reviews                                                                     | Read and reply. No file changes, no commits.                                                                                           |
| Small change   | one behaviour you can say in one sentence, with nothing on the approval list in `docs/guardrails.md` | Say the sentence to the user: what will be true when it is done, its acceptance criterion. Then run the change loop below, test first. |
| Planned change | everything else: several behaviours, several modules, anything on the approval list, phase 1         | Write a plan file in `docs/plans/` (format: `docs/plans/README.md`, skill `plan-a-change`), get the user's approval, then work it.     |

When in doubt, plan. A small change that grows a second behaviour, or touches
something on the approval list, stops and becomes a plan.

Phase 0 runs through skill `product-definition` on one branch from `staging`,
without a plan file; of the definition of done, items 4, 5, 7, 9 and 11 to 14
apply.

## Shared skills

Every agent loads `skill-creator`, `grill-me` and `handoff` at entry. These are
locked shared procedures. Only their project-specific outputs evolve without
user approval. For a project skill change run
`node scripts/repo-skills.mjs --load --skill=skill-creator` before editing.
Review the evaluation evidence and stage the handoff with the skill.

## Unclear requests

Ask before you build when a request can be read two ways or lacks something the
work depends on (`grill-me` uses `grilling`). Look up what the docs and code
already answer first; ask only what changes the work.

- Number the questions, so the user can answer "1 yes, 2 B".
- Give each one your recommended answer and the reason.
- Put each answer where it belongs: the plan file, a product decision in
  `product/decisions/`, or `product/open-questions.md` when nobody knows yet.

```text
1. Can guests check out without an account?
   Recommended: yes. The PRD names sign-up as the biggest drop-off.
2. Which payment methods in the first release?
   Recommended: cards only; the roadmap puts invoices in Next.
```

Phase 0 fills the `product/` files with questions like these, one file at a time
(skill `product-definition`).

## Hygiene before every handoff and finish

Run `node scripts/repo-skills.mjs --hygiene` after verification and again after
committing. Read-only sessions use their entry `--close` command, which runs the
same check even when status has not changed. The pre-commit hook and CI also run
it through `--check`. A nonzero result blocks completion. Without a runner,
perform the same review manually and disclose the missing check.

The scan compares nonempty regular files by content in the Git index and working
tree, including nonignored untracked files. Skill LICENSE copies stay with their
skills. It flags backups, logs, editor swaps, patch leftovers and temporary
files, including ignored matches outside common build and dependency trees. It
prints paths only and deletes nothing.

Review the diff, full status and task-owned output locations for other residue
and near-duplicates. Preserve intentional generated files, evidence and user
work. Remove only confirmed task-owned leftovers. For uncertain ownership or an
intentional duplicate, report the paths and resolve the finding with the owner.
Never erase files just to pass. Rerun the check after cleanup.

## Read-only close

Check duplicates and unnecessary artifacts. Check evidence against the question.
Confirm the working tree matches entry, remove only your own temporary artifacts
and report unresolved differences. State limitations. Never claim edits, passing
checks or approval without proof.

## Session loop

Each session starts and ends as `AGENTS.md` (Session) says (skill
`repo-memory`). How to do it, the formats for progress, gotchas and handoff
notes, and how to keep context small on a long task (skill `context-budget`):
`docs/context-and-memory.md`.

## Change loop

1. Branch from an up-to-date `staging` (names below).
2. Write the failing test first: the happy path and edge cases of each
   acceptance criterion, or for a bug a regression test that fails on the
   current code (`docs/testing.md`, skill `tdd`). When a bug's cause is not
   clear, find it with skill `diagnosing-bugs`.
3. Write the smallest code that makes it pass (skill `ponytail`). For UI, follow
   the skills `design-system`, `project-design` and `accessibility`;
   `frontend-design` only proposes, in phase 1, type, palette and layout options
   for the direction in `product/brand.md`, and `design-system` turns the choice
   into tokens. For an event, follow `analytics-tracking`; for a module's
   interface, `codebase-design`; for docs, `orwell-writing`.
4. Before you change a shared type, an external API contract, auth or a token,
   search for every place that uses it and keep them working in the same change.
5. Update affected skills and guides. Run `npm run verify:full` and all platform
   suites on final code. For shared proposals the live loader requires approval.
   Run the pre-approval tests in an isolated preview per docs/gam-approval.md.
   Repeat full verification on the real approved index before committing.
6. Check items 1 to 10 of `docs/definition-of-done.md` one by one; run the
   skills `deslop`, then `independent-review`.
7. Record memory and run `hygiene`. Review the final diff and repeat
   verification after substantive changes.
8. Report the tested result and any remaining gaps. For a feature, an
   independent PM must verify the whole story before you ask the initiator for
   final acceptance. Collect any protected change approval on the final diff.
9. Commit locally after acceptance. Recheck the evidence after any edit.
10. Confirm the remaining definition of done and report the commit. Publish only
    with explicit permission under docs/git-and-ci.md.

## Branches

Follow docs/agent-gates.md locally. When publication is authorized, work flows
through a pull request into `staging`, and `main` is promoted to the tested
`staging` commit. Each step and the merge rules: `docs/git-and-ci.md`.

- Branch from `staging`, never from `main`.
- Name it `<type>/<id>-<slug>`, or `<type>/<slug>` with no story or issue: the
  type is a commit type, the id the story or issue number, the slug a few
  kebab-case words. Examples: `feat/us-012-guest-checkout`,
  `fix/142-rounding-error`, `chore/update-deps`.
- One local feature per prompt; delete it after the merge.

## Commits

The commit-msg hook (`scripts/check-commit-msg.mjs`) checks the subject, and CI
checks every commit in a pushed range.

- Subject: `type(scope): summary`, at most 72 characters, no period at the end.
- Type: `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`,
  `ci`, `chore` or `revert`.
- Scope: optional, lower-case kebab-case, the module or area (`checkout`).
- `!` before the colon marks a breaking change; the body says what breaks.
- Summary: imperative mood, as in "add", not "added" or "adds".
- Body, after a blank line: why the change was made, not a list of files.
- Footer: issue references such as `Closes #42`, and git trailers.
- One logical change per commit; leave no `debugger`, console noise or test-only
  code behind.

Good:

```text
feat(checkout): let guests pay without an account

Sign-up was the biggest drop-off in the order flow. The order keeps the
email, and the account is offered after payment.

Closes #42
```

```text
fix(auth)!: reject expired sessions on the server
```

Bad: `WIP` (no type, says nothing); `feat(Checkout): Added stuff.` (capital
scope, past tense, vague, period); `fix: update file` (says nothing about the
behaviour).

## Report

End every task with a report the user can check:

- What was done, in one or two sentences.
- Files changed, each with the reason.
- The evidence for each item of `docs/definition-of-done.md`.
- Assumptions you made.
- Security notes: what the change touches (auth, input, data, secrets) and how
  you checked it.
- What is partial or open, and the next step.

A subagent reports in the same shape, under 2k tokens
(`docs/context-and-memory.md`).
