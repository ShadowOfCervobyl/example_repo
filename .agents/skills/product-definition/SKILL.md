---
name: product-definition
description: Define the product with the user in phase 0. Fill the product/ templates one file at a time, in the order product/README.md gives, through numbered questions that each carry a recommended answer, then run the product gate and get the user's sign-off. Use for a new project, in phase 0, or when asked to define the product or write its vision, personas, positioning, PRD, metrics, brand or roadmap.
license: MIT
---

# Product definition

Phase 0 (Define) settles what to build, for whom, and how to tell it works,
before any code. The user decides; you ask, propose and write. The fill rules
and the order are in `product/README.md`; the gate is in
`docs/development-plan.md` (Phase 0). This skill runs the conversation.

## Start

1. Read `product/README.md` in full: How to fill them, Order, Project types and
   Sign-off.
2. Run `npm run check:docs -- --gate=product`. It lists every open
   `TODO(phase-0)` marker with its file and line. Start at the first file in the
   order that still has one; an earlier session may have filled the rest.
3. Ask what the user already has: notes, interviews, data, a pitch, a list of
   competitors. Read it before you ask anything it answers.
4. Ask for the project type (web app, landing page, mobile app or full product)
   and the name of the person who signs off. The type decides which files and
   sections apply (`product/README.md`, Project types).

## Fill one file

Finish one file before you start the next, in the order of the README's table.
For each file:

1. Read the whole file. Each section says what a good answer looks like and
   gives an example.
2. Draft what the earlier files and the user's material already answer. A draft
   is a proposal until the user accepts it.
3. Ask about the open sections: numbered questions, three to seven per message,
   each with your recommended answer and its reason (`docs/workflow.md`, Unclear
   requests). When an answer stays vague or a section is hard, question the user
   in depth with the `grilling` skill.
4. Write each answer in place of its marker, in the section's own form: real
   rows replace the placeholder rows of a table, and a list gets one line per
   item. Keep the guidance text above it.
5. A section that does not apply gets one line saying why, once the user agrees,
   such as "Not needed: landing page without sign-up". Its marker goes.
6. What nobody knows yet goes in `product/open-questions.md`; a belief the plan
   rests on goes in `product/assumptions.md` with its test. If the user decides
   to go ahead on a belief, write it as the answer and log it as an assumption.
   If they cannot answer at all, the marker stays.
7. Show the user the file, make their corrections, and commit it, for example
   `docs(product): fill personas and jobs`.

Never remove a `TODO(phase-0)` marker without the user's answer for that
section. Never invent an answer to clear one: an open marker is honest, a
made-up answer is not.

## Carry answers forward

Later files build on earlier ones. Check each new file against the ones before:

- Every bet named in the strategy is a row in `product/assumptions.md`.
- The goal of the first release is measured by the North Star in
  `product/metrics.md`.
- Every metric has at least one event in the metric-to-event map, named
  `object_action` in the past tense (`docs/analytics.md`, Names).
- Every P0 capability in `product/prd.md` has its stories in
  `product/user-stories.md`.
- After the PRD, fill the Project terms table in `docs/glossary.md` from its
  core entities. The gate does not read the glossary, so do it on purpose.
- In `product/voice-and-tone.md`, keep the Banned phrases heading and one phrase
  in backticks per bullet: `npm run check:ui` reads that list.
- A choice with real trade-offs (scope, a price, a dropped feature) gets a
  record in `product/decisions/`, copied from
  `product/decisions/pdl-000-template.md`.

## Finish

1. Before sign-off, each blocking question in `product/open-questions.md` has an
   answer, or the user has accepted the risk.
2. Run `npm run check:docs -- --gate=product`. Only the marker under Sign-off in
   `product/README.md` may be left.
3. Ask the user to read the files and approve them. Point them at what matters
   most: the goal of the first release and the North Star, the scope and what is
   out of it, the riskiest assumptions, and any risk they accepted.
4. After an explicit yes, replace the Sign-off marker with their name and the
   date. This marker is always the last one cleared.
5. Run the gate again; it must end with `check-docs: ok`. Commit.
6. Record the passed gate as its own progress entry: the phase, the date and who
   signed off (`repo-memory`). Commit.
7. Ask the user to open and merge this branch's pull request into `staging`
   (`docs/git-and-ci.md`, Pull requests); opening and merging one needs their
   word. The gate closes with that merge (`docs/development-plan.md`, How the
   phases run).
8. Phase 1 (Architect) is a Planned change; after the merge, start it in a fresh
   session on a branch from `staging` (`plan-a-change`).

## Example round

```text
vision-and-strategy.md, round 1
1. Who has the problem, and what does it cost them today?
   Recommended: "Freelance designers lose about three hours a week chasing
   late invoices." Your interview notes name it in 9 of 12 calls.
2. What must the first release achieve, with a number and a date?
   Recommended: 200 freelancers send their first invoice within 30 days of
   launch. It matches the North Star you sketched.
3. Who pays, and roughly how much?
   Recommended: the freelancer, one plan at about 12 euros a month. Nothing
   confirms the price yet, so I will log it as an assumption, to be tested
   with five calls before the go-to-market file.
```
