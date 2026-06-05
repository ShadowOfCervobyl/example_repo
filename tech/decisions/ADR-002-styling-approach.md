# ADR-002 — Styling Approach: Tailwind CSS + CSS Custom Properties for Design Tokens

**ID:** ADR-002 **Title:** Tailwind CSS for utilities, CSS custom properties for
design token values **Date:** [YYYY-MM-DD] **Status:** Accepted

---

## Context

We need a consistent, maintainable styling approach that:

- Integrates with AI code generation tools (v0, Cursor) effectively
- Enforces the design token system
- Supports dark mode well
- Scales with team size
- Allows Figma → code workflow

## Decision

Use **Tailwind CSS v4** for layout and spacing utilities, with **CSS custom
properties** (CSS variables) for all design token values (colors, border radii,
shadows). Design tokens are defined once in `design/tokens/tokens.json`,
compiled to CSS custom properties in `src/styles/globals.css`, and referenced
both in Tailwind theme config and directly in CSS.

## Alternatives Considered

| Option                          | Summary             | Why Not Chosen                                     |
| ------------------------------- | ------------------- | -------------------------------------------------- |
| **Tailwind + CSS custom props** | Best of both        | _Chosen_                                           |
| Tailwind only                   | Fast, AI-friendly   | Hard-coded values — tokens hard to maintain        |
| CSS Modules                     | Encapsulated        | Less AI code gen support; verbose for utilities    |
| Styled Components / CSS-in-JS   | Runtime flexibility | Runtime cost; poor RSC compatibility in Next.js 15 |
| Vanilla CSS only                | Maximum control     | Slower iteration; less AI tool ecosystem support   |
| UnoCSS                          | Similar to Tailwind | Smaller community; fewer AI training examples      |

## Consequences

### Positive

- Tailwind utility classes understood by every major AI tool (v0 generates
  Tailwind natively)
- CSS custom properties enable true runtime dark mode (no class regeneration)
- Token changes in one file (`tokens.json`) propagate everywhere via
  `globals.css`
- Easy Figma sync via Token Studio mapping to CSS variables
- Zero runtime cost (static CSS)

### Negative / Trade-offs

- Two systems to learn (Tailwind + CSS custom props) — mitigated by clear rules:
  - Tailwind: layout, flexbox, grid, media queries
  - CSS vars: colors, brand values, shadows, motion durations
