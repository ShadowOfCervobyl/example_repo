# User stories

The backlog of the first release: one story per user-visible capability in
[prd.md](prd.md), for a persona in [personas.md](personas.md). Each acceptance
criterion becomes at least one test, so write criteria a test can check. Landing
page: may skip, unless the page has a form or a checkout.

## How to write a story

- One persona, one goal, one outcome; small enough to build and test in a day or
  two. Split anything bigger.
- IDs are permanent: `US-001`, `US-002`. A dropped story stays, marked dropped.
- Criteria in Given, When, Then form: the happy path plus at least one error or
  edge case (empty input, no connection, no permission, a duplicate).
- Priority as defined in the Scope section of [prd.md](prd.md).
- Name the flow in `design/ux-flows/` and the events the story fires
  ([metrics.md](metrics.md)).

## Template

```markdown
### US-<nnn>: <title>

As <persona>, I want <goal>, so that <outcome>.

Priority: <P0, P1 or P2>. Flow: <flow file>. Events: <object_action, ...>.

- Given <context>, when <action>, then <observable result>.
- Given <error or edge case>, when <action>, then <how the product recovers>.
```

## Stories

TODO(phase-0): the P0 stories of the first release, written with the template
and grouped under one heading per capability.
