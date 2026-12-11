# Product requirements: first release

What the first release does, for whom, and when it is ready to ship. Why the
product exists is in [vision-and-strategy.md](vision-and-strategy.md); this page
holds scope and requirements. A later release gets its own copy of this page or
its own section.

## Summary

Two or three sentences: who the release is for, what they can do with it, and
the outcome it targets (the goal in
[vision-and-strategy.md](vision-and-strategy.md)).

TODO(phase-0): the summary.

## Users and jobs

The persona this release serves first and the jobs it covers, by name from
[personas.md](personas.md). Jobs left for later go under Out of scope.

TODO(phase-0): the persona and the jobs this release serves.

## Scope

Capabilities in plain words, each with a priority (P0 must ship, P1 should, P2
could) and its stories in [user-stories.md](user-stories.md). Landing page: list
the page sections in order, each with its job, plus the call to action and any
form fields.

TODO(phase-0): the capabilities with priorities and story IDs.

| Capability     | Priority | Stories    |
| -------------- | -------- | ---------- |
| `<capability>` | `<P0>`   | `<US-001>` |

## Out of scope

What this release will not do, even if asked, and why. Permanent exclusions are
the non-goals in [vision-and-strategy.md](vision-and-strategy.md).

TODO(phase-0): at least three exclusions with reasons.

## Critical journeys

The one to three paths that must always work, such as signing up, the core task,
or paying. Each one becomes a flow in `design/ux-flows/` and a Playwright smoke
test with axe in `tests/e2e/`.

TODO(phase-0): each journey as three to six steps, from entry point to outcome.

## Core entities and terms

The nouns of the product (for example project, invoice, client), one line each.
Add each to the Project terms table in `docs/glossary.md`; phase 1 models them
in `tech/data-model.md`.

TODO(phase-0): the core entities.

## Quality requirements

The project defaults cover performance budgets (`tech/performance.md`),
accessibility (`design/accessibility.md`) and security (`tech/security.md`).
Write down only what this product needs on top:

- Platforms: browsers, devices, OS versions, offline use.
- Data: personal or sensitive data it holds, and where that data may live.
- Languages and regions: languages; date, number and currency formats.
- Scale: expected users and data at launch and after a year.
- Look: light or dark mode, supported screen sizes (direction in
  [brand.md](brand.md)).

TODO(phase-0): each item above, or "default".

## Integrations and dependencies

Outside services (payments, email, sign-in, data sources), content or legal
work, and people the release depends on. Adding a service or dependency needs
the user's approval (`docs/guardrails.md`).

TODO(phase-0): each dependency and who provides it, or "none".

## Launch criteria

What must be true to ship beyond the Definition of done: content written, terms
and privacy policy published, support ready, a beta threshold met.

TODO(phase-0): the launch criteria.

## Risks

What could sink the release (demand, feasibility, a dependency, a deadline), how
likely it is, and the plan if it happens.

TODO(phase-0): the top risks and their mitigations.

| Risk     | Likelihood | Impact   | Mitigation |
| -------- | ---------- | -------- | ---------- |
| `<risk>` | `<low>`    | `<high>` | `<plan>`   |
