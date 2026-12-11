# PDL-000: Product decision template

Copy this file to `pdl-<nnn>-<slug>.md` in this folder (the next free number, a
kebab-case slug) for each product decision: scope, priority, pricing,
positioning, a dropped feature, a changed assumption. Its heading becomes
`PDL-<nnn>: <title>`. Technical decisions are ADRs in `tech/decisions/`. Keep a
record short; when a decision changes, write a new record and mark the old one
superseded instead of editing it.

Status: proposed, accepted, or superseded by `PDL-<nnn>`. Date: `<yyyy-mm-dd>`.
Decided by: `<name>`.

## Context

The situation and the forces at play: data, user feedback, constraints. Link the
assumption, open question or metric that prompted the decision.

## Decision

What was decided, in one or two sentences.

## Options considered

| Option            | For     | Against     |
| ----------------- | ------- | ----------- |
| `<chosen option>` | `<for>` | `<against>` |
| `<other option>`  | `<for>` | `<against>` |

## Consequences

What gets easier, what gets harder, what to watch, and when to look at this
decision again.
