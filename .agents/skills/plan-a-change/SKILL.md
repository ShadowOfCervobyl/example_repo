---
name: plan-a-change
description: Turn a request into a plan file in docs/plans (spec, acceptance criteria, tasks small enough for one session that each start with a failing test, progress and decision logs), get the user's approval, then work it task by task. Use for a Planned change (several behaviours or modules, anything that needs approval, phase 1 work) or when asked to plan, spec or break down work.
license: MIT
---

# Plan a change

A Planned change gets a plan file before any code. The plan is the spec the user
approves, the task list the work follows, and the record of what happened. Its
name, sections and logs are fixed in `docs/plans/README.md`; the modes are in
`docs/workflow.md` (Modes).

## Does it need a plan?

- **Answer** (a question or a review): no plan and no file changes.
- **Small change** (one behaviour you can say in one sentence, nothing on the
  approval list in `docs/guardrails.md`): no plan. Say the sentence to the user,
  then work test first.
- **Planned change** (everything else: several behaviours or modules, anything
  on the approval list, phase 1 work): write a plan. When in doubt, plan.
- A small change that grows a second behaviour, or reaches the approval list,
  stops and becomes a plan.
- A request that can be read two ways gets questions first (`grilling`).

## Write the plan

1. Read before you write: the newest entry in `docs/memory/progress.md`, the
   docs the change touches (What to load, in `docs/context-and-memory.md`) and
   the code it changes. Search first; give a broad exploration to a subagent
   (`context-budget`).
2. On the feature branch, list `docs/plans/` for the next free number and create
   the file as the README names it. Status: draft.
3. Fill each section of the README's format. What makes each one useful:
   - Context: why, and what exists today. Link the docs; do not paste them.
   - Decisions: each choice with its reason. An open choice is a numbered
     question with your recommended answer.
   - Files: every file you expect to create, change or delete.
   - Tasks: each fits one session, names its first failing test and ends with
     `npm run verify` passing. Order them so each builds on the one before.
   - Acceptance criteria: behaviour a user or a caller can observe, each with
     the test, check or observation that shows it. Their happy paths and edge
     cases become the tests (`docs/testing.md`, Test first).
   - Security: what the change touches (auth, input, personal data, secrets) and
     how each is handled. If it touches none, say so in one line.
   - Assumptions and Verification: what you take as true without proof, and
     real-path steps someone else can repeat.
   - Progress log and Decision log: empty until the work starts.
4. Ask for approval. Give the user the path and a short summary: the acceptance
   criteria, the tasks, anything on the approval list, and the open questions
   with your recommendations. Set the status to approved, with the name and the
   date, only after they say yes. The approved plan is the yes for the
   approval-list items it names (`docs/guardrails.md`).
5. Commit the plan, for example `docs(plans): add the guest checkout plan`.

## Work the plan

Work the tasks as `docs/plans/README.md` (Working a plan) says, one per session
where you can. For each task:

1. Read the plan's status, the task and the last lines of its progress log.
2. Write the task's failing test and watch it fail for the right reason (`tdd`).
3. Write the smallest code that makes it pass (`ponytail`).
4. Run `npm run verify`.
5. Add a line to the progress log, and one to the decision log for each choice
   you made.
6. Commit with a conventional message (`docs/workflow.md`, Commits).

A change to the scope or to an acceptance criterion goes to the user before you
build it; update the plan after their yes.

After the last task, finish as the change loop says (`docs/workflow.md`, Change
loop, steps 5 to 10): verify; items 1 to 10 of the definition of done, with
`deslop` and then `independent-review` (it gets this plan and the diff); the
memory files (`repo-memory`); commit; report; the user's sign-off, then items 11
to 14, and the pull request into `staging` when the user says so. Set the status
to done when the definition of done is met, sign-off included
(`docs/plans/README.md`, Working a plan). Once the work is released, delete the
plan file (`docs/plans/README.md`, Files).

## Weak and useful

```text
Weak:   3. Build checkout.
Useful: 3. A guest pays by card without an account. First test: createOrder
           accepts an order with an email and no user id.

Weak:   AC-2: Checkout is fast and easy to use.
Useful: AC-2: A guest order keeps the email for the receipt, shown by an
        integration test on createOrder.

Weak:   Security: n/a.
Useful: Security: createOrder takes an email from the client; the server
        validates it with the order schema before it is stored.
```
