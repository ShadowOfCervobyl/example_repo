# ADR-000: Architecture decision record template

Copy this file to `adr-<nnn>-<slug>.md` in this folder (the next free number, a
kebab-case slug) for each technical decision: the stack, a phase-1 choice
(database, auth, hosting, a provider), a package that shapes the code, a change
to a module boundary or a check, a module moved into its own service. Its
heading becomes `ADR-<nnn>: <title>`. Product decisions go in
`product/decisions/`. Keep a record short; when a decision changes, write a new
record and mark the old one superseded instead of editing it.

Status: proposed, accepted, or superseded by `ADR-<nnn>`. Date: `<yyyy-mm-dd>`.
Decided by: `<name>`.

## Context

The problem and the forces at play: requirements, constraints, cost, what the
team knows. Link the PRD section, metric or assumption behind it.

## Decision

What was decided, in one to three sentences. For a module moved into its own
service, name the trigger: deploy cadence, scaling or isolation.

## Options considered

| Option            | For     | Against     |
| ----------------- | ------- | ----------- |
| `<chosen option>` | `<for>` | `<against>` |
| `<other option>`  | `<for>` | `<against>` |

## Consequences

What gets easier, what gets harder, which docs, checks and packages change, and
when to look at this decision again.

## Verification and evolution

Name the invariant and the test that fails if it breaks. Describe rollout,
rollback and the condition for reconsidering this decision. Identify the
affected skills, platform guides and module owners. Link the superseded record
and update its status when accepted.
