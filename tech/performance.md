# Performance

The budgets every page holds, how they are checked and how to stay inside them.
Item 8 of `docs/definition-of-done.md` asks for the budget results.

## Budgets

| Metric                                       | Budget   | Measured by                        |
| -------------------------------------------- | -------- | ---------------------------------- |
| Largest Contentful Paint (LCP)               | ≤ 2.5 s  | Lighthouse                         |
| Cumulative Layout Shift (CLS)                | ≤ 0.1    | Lighthouse                         |
| Total Blocking Time (TBT)                    | ≤ 200 ms | Lighthouse (the lab proxy for INP) |
| JavaScript per page, compressed              | ≤ 150 KB | Lighthouse                         |
| LCP in the field                             | ≤ 2.5 s  | production monitoring              |
| Interaction to Next Paint (INP) in the field | ≤ 200 ms | production monitoring              |
| CLS in the field                             | ≤ 0.1    | production monitoring              |

The lab budgets are checked by the Lighthouse job in CI on every push to staging
or main, pull request and manual run (`docs/git-and-ci.md`, CI): it starts the
production build and runs Lighthouse with its default mobile settings against
each URL in `.lighthouserc.json`, where each budget is an error, so a page over
a budget fails the job. `npm run verify:full` does not run Lighthouse. Add every
public page and the first page of each critical journey to that URL list.

Field values are the 75th percentile of real visits, and their budgets are
Google's "good" Core Web Vitals. They need the monitoring tool chosen in phase 1
(`tech/tech-stack.md`); until then there is no field data.

## Changing a budget

- Never raise a budget to get a change green (`AGENTS.md`). Make the page
  faster, or stop and ask the user.
- A project may tighten budgets in phase 1. Any change is an ADR, made in the
  same commit as `.lighthouserc.json` and this table, and needs the user's yes
  first (`docs/guardrails.md`).

## Staying inside the budgets

- Rendering: Server Components send no JavaScript. Put `'use client'` on the
  smallest component that needs it (`docs/coding-standards.md`).
- Images: `next/image` with `width` and `height` (or `fill` in a sized parent)
  and `sizes` for responsive images; `priority` only on the LCP image.
- Fonts: `next/font`, self-hosted, only the families and weights in use.
- JavaScript: read First Load JS per route in the `npm run build` output. Load a
  heavy component that most visits do not need with `next/dynamic`. Prefer the
  platform to a package; a new package follows "Adding a package" in
  `tech/tech-stack.md`.
- Third-party scripts: `next/script` with `afterInteractive` or `lazyOnload`;
  analytics only after consent (`docs/analytics.md`).
- Data: fetch on the server, in parallel where calls do not depend on each
  other. Paginate every list (`tech/api-spec.md`). One query per list, not one
  per row. Cache what is the same for every user (`next: { revalidate }`).
- Layout shift: reserve space for images, embeds and content that loads late;
  never insert content above what the user is reading; animate only `transform`
  and `opacity`, with durations from the tokens (`design/design-system.md`).

## Measuring

- `npm run build` prints First Load JS per route.
- Before a pull request with a user-facing change, run Lighthouse from Chrome
  DevTools in mobile mode on the production build (`npm run build`, then
  `npm run start`) and compare the lab values with the budgets above.
- On the pull request, the Lighthouse job in CI checks every URL in
  `.lighthouserc.json`.
- In production, the monitoring tool records the field metrics and the timing of
  each critical journey (`tech/architecture.md`).
