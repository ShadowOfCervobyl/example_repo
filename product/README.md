# Product docs

Phase 0 (Define) settles what to build, for whom, and how to tell it works,
before any code. These files hold the answers, and agents read them in every
later phase. The `product-definition` skill walks the user through them in the
order below.

## How to fill them

- Work through the files in order, with the user. Each section says what a good
  answer looks like and gives an example.
- Each section the user must decide ends with a marker line. Replace the marker
  with the answer.
- A section that does not apply gets one line saying why, such as "Not needed:
  landing page without sign-up", and loses its marker too.
- Never invent an answer to clear a marker. Log what nobody knows yet in
  [open-questions.md](open-questions.md) and each unproven belief in
  [assumptions.md](assumptions.md).
- `npm run check:docs -- --gate=product` lists every open marker with its file
  and line. Phase 1 (Architect) starts when it reports none and the user has
  signed off below.
- After phase 0, keep the files current: a changed product decision gets a
  record in [decisions/](decisions/), and the roadmap and metrics are reviewed
  at each phase boundary.

## Order

| Step | File                                               | Answers                                           |
| ---- | -------------------------------------------------- | ------------------------------------------------- |
| 1    | [vision-and-strategy.md](vision-and-strategy.md)   | Problem, vision, first goal, strategy, model      |
| 2    | [personas.md](personas.md)                         | Who it is for and the jobs they need done         |
| 3    | [competitive-analysis.md](competitive-analysis.md) | What they use today and where it falls short      |
| 4    | [positioning.md](positioning.md)                   | Why they would choose this product                |
| 5    | [prd.md](prd.md)                                   | What the first release does                       |
| 6    | [metrics.md](metrics.md)                           | How success is measured, and the events behind it |
| 7    | [user-stories.md](user-stories.md)                 | The first release as testable stories             |
| 8    | [brand.md](brand.md)                               | Identity, personality, visual direction           |
| 9    | [voice-and-tone.md](voice-and-tone.md)             | How the product writes, and banned phrases        |
| 10   | [go-to-market.md](go-to-market.md)                 | Audience, channels, pricing, launch               |
| 11   | [roadmap.md](roadmap.md)                           | Now, next and later                               |

Kept open throughout: [assumptions.md](assumptions.md) for bets to test,
[open-questions.md](open-questions.md) for what is unknown, and
[decisions/](decisions/) for product decisions, one record each.

## Project types

- Web app: every file.
- Landing page: skip roadmap.md, and user-stories.md unless the page has a form
  or a checkout. Sections marked "Landing page" say what else may be short or
  skipped. The North Star is usually the page's conversion.
- Mobile app: add the store listing, privacy labels and review time to
  go-to-market.md, and devices and OS versions to the quality requirements in
  prd.md.
- Full product (several surfaces, such as web app, mobile app and emails): name
  the surface of each capability and journey in prd.md.

## Sign-off

TODO(phase-0): when no other marker is left, ask the user to read these files
and approve them; write their name and the date here.
