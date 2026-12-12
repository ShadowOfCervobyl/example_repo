---
name: independent-review
description: Get a fresh-context review of a change from a subagent or a fresh session given the plan and the diff but not the author's notes, checking correctness, requirement gaps, tests, security and conventions, then fix or record every finding. Use before sign-off (definition of done item 10), after deslop, for a release in phase 3, or when asked to review a diff or get a second opinion.
license: MIT
---

# Independent review

The author of a change reads it through their own intent and misses what the
code does instead. A reviewer with fresh context sees only what is there. Item
10 of `docs/definition-of-done.md` asks for this review on every change; in the
change loop it comes after `deslop` (`docs/workflow.md`, Change loop, step 6).

## Set it up

1. Commit or stage every new file: the diff leaves out untracked files.
2. Start a reviewer with no history: a subagent, or a fresh session on the same
   branch. Never the session that wrote the code, even after a compaction.
3. Give it the prompt below and nothing else. Fill in the plan: the plan file's
   path, or for a small change its one sentence, which is its acceptance
   criterion. The reviewer gets the diff itself.
4. Leave out your reasoning, your summary, the conversation and what you think
   is fine: they carry your blind spots across.

For a release in phase 3 (`docs/development-plan.md`), the plan line names the
plans of the release, and the diff line becomes
`git diff origin/main...origin/staging`.

## The prompt

```text
Review a change you did not write. You get the plan and the diff, not the
author's notes. Change no files.

Plan: <path of the plan file; for a small change, its one sentence, which is
its acceptance criterion>
Diff: run `git fetch origin`, then `git diff --merge-base origin/staging`.
You may open any file in the repository to understand the diff.

Check, in this order:
1. Correctness. On every path the diff adds or changes, does the code do what
   the plan says? Look for wrong conditions, off-by-one errors, unhandled
   errors, empty or missing input, concurrency, time zones and units.
2. Requirement gaps. Is each acceptance criterion met? What does the plan ask
   for that the diff lacks? What does the diff do that the plan does not ask
   for?
3. Tests. Does each criterion have a test that fails if the behaviour breaks,
   for its happy path and its edge cases? Do the tests check behaviour rather
   than mocks? Is any test skipped, focused, deleted or weakened?
4. Security. Answer the review question in tech/security.md (section Review)
   for the changed code. Is input validated at each trust boundary? Can a
   secret reach the code, the logs or the browser?
5. Conventions. Does the diff keep the dependency direction and data ownership
   that tech/architecture.md sets (section Boundaries and their checks)? Does
   it follow the rules whose Check is review in docs/coding-standards.md and
   docs/naming.md?

Report each finding on one line, most severe first:
[severity] file:line: what is wrong. Fix: the change that resolves it.
Severity: blocker (wrong result, data loss, security hole, unmet acceptance
criterion), major (likely bug, or a criterion without a real test), minor
(edge case, unclear code), nit (style; optional to fix).
Then list what you could not check, and why. With no findings, say so and
list what you checked. Stay under 2k tokens: no praise, no summary of the diff.
```

The security question lives in `tech/security.md` (Review); the prompt points
there so that the question has one home.

## Act on the findings

Treat each finding as right until evidence shows otherwise. For each one, do one
of these:

- Fix it. A bug fix starts with a regression test that fails on the current code
  (`AGENTS.md`, MUST).
- Record why it stays, with evidence someone else can check: the test that
  already covers the case, or the line of the plan that rules it out. "I
  disagree" and "it works" are opinions, not evidence.
- If it is real but outside the plan's scope, record it as a follow-up under
  Open in `docs/memory/progress.md`. Out of scope does not mean dropped.
- If the fix would change the scope or an acceptance criterion, ask the user: a
  numbered question with your recommended answer.

Never resolve a finding by weakening a test or a check (`AGENTS.md`, MUST NOT),
or by editing the plan to match the code without the user's yes.

After the fixes, run `npm run verify`. If a fix changed logic beyond what the
finding asked for, get a second fresh review of the new diff. A blocker or major
finding left unfixed is a known defect that the user signs off on: name it in
the report.

## Record it

For item 10, the report lists every finding and what happened to it
(`docs/workflow.md`, Report). For a Planned change, also add a line to the
plan's progress log.

```text
1. [blocker] src/modules/checkout/order.ts:42: the total ignores the discount.
   Fixed in 3f2a1c9, with a regression test in order.test.ts.
2. [minor] src/modules/checkout/order.ts:88: the currency is hard-coded.
   Recorded: the plan covers one currency (Decisions, 2); follow-up under
   Open in docs/memory/progress.md.
```
