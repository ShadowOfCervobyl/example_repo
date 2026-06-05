# Typography System

> The complete type system for this project. All values are defined as design
> tokens in `design/tokens/tokens.json`. Apply via CSS custom properties from
> `src/styles/globals.css`.

---

## Font Families

| Role               | Font           | Fallback                                                  | Usage                          |
| ------------------ | -------------- | --------------------------------------------------------- | ------------------------------ |
| **Primary (sans)** | Inter          | -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif | Body text, UI labels, headings |
| **Monospace**      | JetBrains Mono | 'Fira Code', Consolas, monospace                          | Code blocks, numbers, data     |

**Loading:** Via `next/font/google` (self-hosted) — see
`src/config/app.config.ts`. No render-blocking Google Fonts requests.

---

## Type Scale

Base: `16px` (1rem). Scale: 1.25 Major Third.

| Token                    | Size | rem      | Use Case                          |
| ------------------------ | ---- | -------- | --------------------------------- |
| `--token-font-size-xs`   | 12px | 0.75rem  | Helper text, timestamps, badges   |
| `--token-font-size-sm`   | 14px | 0.875rem | Secondary body, labels, nav items |
| `--token-font-size-base` | 16px | 1rem     | Primary body copy                 |
| `--token-font-size-lg`   | 18px | 1.125rem | Lead paragraphs, large labels     |
| `--token-font-size-xl`   | 20px | 1.25rem  | Section headings (h4)             |
| `--token-font-size-2xl`  | 24px | 1.5rem   | Subheadings (h3)                  |
| `--token-font-size-3xl`  | 30px | 1.875rem | Page headings (h2)                |
| `--token-font-size-4xl`  | 36px | 2.25rem  | Large headings (h1)               |
| `--token-font-size-5xl`  | 48px | 3rem     | Hero headings                     |
| `--token-font-size-6xl`  | 60px | 3.75rem  | Display / marketing               |

---

## Font Weights

| Token    | Weight | Use                             |
| -------- | ------ | ------------------------------- |
| Regular  | 400    | Body copy                       |
| Medium   | 500    | UI labels, nav items            |
| Semibold | 600    | Headings h3–h4, emphasis        |
| Bold     | 700    | Headings h1–h2, strong emphasis |

---

## Line Heights

| Context                 | Line Height | Ratio |
| ----------------------- | ----------- | ----- |
| **Tight** (headings)    | 1.1–1.2     | —     |
| **Normal** (body)       | 1.5–1.6     | —     |
| **Relaxed** (long-form) | 1.7–1.8     | —     |

---

## Heading Hierarchy (HTML)

Each page has **exactly one `<h1>`**. Heading levels are semantic — do not skip.

| Level | Size Token | Weight       | Color        | Usage                      |
| ----- | ---------- | ------------ | ------------ | -------------------------- |
| h1    | `4xl`      | Bold 700     | `fg-default` | Page title (once per page) |
| h2    | `3xl`      | Bold 700     | `fg-default` | Major sections             |
| h3    | `2xl`      | Semibold 600 | `fg-default` | Sub-sections               |
| h4    | `xl`       | Semibold 600 | `fg-default` | Groupings                  |
| h5    | `lg`       | Medium 500   | `fg-muted`   | Labels                     |
| h6    | `base`     | Medium 500   | `fg-muted`   | Fine-grained labels        |

---

## Typography in Pencil.dev

When designing in Pencil.dev, use these style names:

- `Text/Body` → `font-size-base`, weight 400
- `Text/Body-SM` → `font-size-sm`, weight 400
- `Text/Label` → `font-size-sm`, weight 500
- `Heading/H1`, `Heading/H2`... → as per scale above

Connect Pencil.dev styles to CSS custom properties via token export.

---

## Responsive Typography

Use `clamp()` for fluid scaling between breakpoints:

```css
/* h1: scales from 36px (mobile) to 60px (desktop) */
h1 {
  font-size: clamp(var(--token-font-size-4xl), 5vw, var(--token-font-size-6xl));
}
```
