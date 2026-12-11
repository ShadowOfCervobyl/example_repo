# Vision and strategy

Why the product exists, what the first release must achieve, and how the product
wins. This is the first phase-0 doc; [README.md](README.md) says how to fill all
of them. Phase 1 (Architect) starts only after the user signs off and
`npm run check:docs -- --gate=product` reports no open marker.

## Problem

Who has the problem, when it hits them, what it costs today (time, money, risk),
and how you know: interviews, data or support tickets, not opinion. Specific
beats broad: "freelance designers lose about three hours a week chasing late
invoices", not "people struggle with admin".

TODO(phase-0): the problem in two or three sentences, then the evidence.

## Today's workaround

What people do instead today (a competitor, a spreadsheet, a person, or nothing)
and why it falls short. The full comparison goes in
[competitive-analysis.md](competitive-analysis.md).

TODO(phase-0): the main workaround and its biggest gap.

## Vision

The change the product makes for its users in two to five years, in one or two
sentences they would recognise. No features.

TODO(phase-0): the vision.

## Goal of the first release

One outcome with a number and a date, measured by the North Star in
[metrics.md](metrics.md): "200 freelancers send their first invoice within 30
days of launch", not "launch the MVP".

TODO(phase-0): the goal, its number and its date.

## Strategy

Where the product plays and how it wins: the first segment (small enough to
win), why now, and the two or three bets the plan depends on, each logged in
[assumptions.md](assumptions.md). Say which advantage grows with use (data,
network, brand, switching cost) or that there is none yet. Landing page: three
lines are enough.

TODO(phase-0): segment, why now, bets, and the advantage.

## Business model

Who pays, for what, roughly how much, and what it costs to serve one customer.
"Free, funded by `<source>`" is a model too. Plans and prices go in
[go-to-market.md](go-to-market.md).

TODO(phase-0): who pays, for what, and the rough unit economics.

## Principles

Three to five rules for trade-offs, each one a reasonable team could choose the
other way. "Fast over complete: fewer features, each loading in under a second"
settles arguments; "quality matters" does not.

TODO(phase-0): the principles, one line each.

## Non-goals

What the product will not do, now or ever, with the reason. Each line saves a
later debate. Exclusions for the first release only go in [prd.md](prd.md).

TODO(phase-0): at least three non-goals with reasons.

## Constraints

Hard limits: launch date, budget, team, platforms, and regulation (privacy,
payments, health, children's data). Also anything the user has already decided,
such as a required vendor or stack.

TODO(phase-0): each constraint that applies.
