# ADR-002: Tailwind CSS v4 on generated design tokens

Status: accepted. Date: 2026-03-15; revised 2026-12-11, when a token build
replaced hand-copied CSS variables. Decided by: the template default.

## Context

Every surface (web pages, email, a mobile app) must use the same design values,
and no component may hard-code a colour, size or font. Agents need one styling
method they apply the same way every time, and a check that catches drift
between the design values and the code.

## Decision

Design tokens live in `design/tokens/` as JSON, the only source of design
values. `npm run tokens:build` generates `src/styles/tokens.css`, a Tailwind v4
`@theme` block, and `src/styles/tokens.ts`, the same values typed for email and
mobile. Components style with Tailwind CSS v4 utility classes built from those
tokens, or with `var(--<name>)` in CSS. Tailwind runs through its PostCSS plugin
(`@tailwindcss/postcss`). `src/styles/globals.css` turns off its default values
for colour, space, type, radius, shadow and motion, so the utilities in those
groups are the token ones; breakpoints, container widths, aspect ratios and blur
keep Tailwind's defaults, as no token group covers them.

## Options considered

| Option                                  | For                                                                       | Against                                          |
| --------------------------------------- | ------------------------------------------------------------------------- | ------------------------------------------------ |
| Tailwind v4 on generated tokens         | one source for web, email and mobile; no runtime cost; checks catch drift | a build step; generated files must not be edited |
| Tailwind with hand-copied CSS variables | no build step                                                             | the copies drift (the setup this replaced)       |
| CSS Modules                             | scoped styles                                                             | tokens still need a pipeline; more code          |
| CSS-in-JS                               | dynamic styles                                                            | runtime cost; awkward with Server Components     |

## Consequences

- `npm run tokens:check` fails when the generated files differ from the JSON;
  `npm run check:ui` rejects raw colours, px sizes and font stacks in `src/`.
  Both run in `npm run verify`.
- A change of design value is a JSON edit and a rebuild, never a component edit
  (`design/design-system.md`).
- One light theme today. A dark theme adds a dark set of semantic tokens and an
  ADR (`design/design-system.md`).
