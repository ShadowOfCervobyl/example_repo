# Color Palette

> The complete color system. All colors are defined as design tokens in
> `design/tokens/tokens.json`. Use **semantic tokens** in code — never primitive
> tokens directly. Dark mode is a first-class citizen: every semantic token has
> a dark mode value in `globals.css`.

---

## Color Architecture

```
Primitive Colors  →  Semantic Aliases  →  Component Tokens
(raw palette)        (role-based)          (context-specific)

brand.600            color.brand.default   button-bg-primary
neutral.900          color.fg.default      text-heading
neutral.200          color.border.default  input-border
```

**Rule:** In JSX and CSS, **only reference semantic tokens**
(`--token-color-brand-default`). Never use primitive values
(`--primitive-color-brand-600`, `#2563eb`).

---

## Brand Colors

Built on a blue palette. Replace `brand.*` in `tokens.json` with your brand
color.

| Token                         | Light              | Dark                 | Usage                  |
| ----------------------------- | ------------------ | -------------------- | ---------------------- |
| `--token-color-brand-default` | #2563eb (Blue 600) | #3b82f6 (Blue 500)   | Primary actions, links |
| `--token-color-brand-hover`   | #1d4ed8 (Blue 700) | #60a5fa (Blue 400)   | Hover states           |
| `--token-color-brand-subtle`  | #eff6ff (Blue 50)  | rgba(59,130,246,0.1) | Tinted backgrounds     |
| `--token-color-brand-text`    | #1d4ed8 (Blue 700) | #60a5fa (Blue 400)   | Brand-colored text     |

---

## Neutrals (UI Grays)

| Token                          | Light   | Dark    | Usage                        |
| ------------------------------ | ------- | ------- | ---------------------------- |
| `--token-color-bg-default`     | #ffffff | #0f172a | Page background              |
| `--token-color-bg-subtle`      | #f8fafc | #1e293b | Cards, sidebars              |
| `--token-color-bg-muted`       | #f1f5f9 | #334155 | Hover backgrounds, inputs    |
| `--token-color-fg-default`     | #0f172a | #f8fafc | Primary text                 |
| `--token-color-fg-muted`       | #64748b | #94a3b8 | Secondary text, placeholders |
| `--token-color-fg-subtle`      | #94a3b8 | #64748b | Tertiary text, disabled      |
| `--token-color-border-default` | #e2e8f0 | #1e293b | Default borders              |
| `--token-color-border-strong`  | #cbd5e1 | #334155 | Emphasized borders           |
| `--token-color-border-focus`   | #3b82f6 | #3b82f6 | Focus rings                  |

---

## Status Colors

| Token                          | Color   | Dark    | Usage                       |
| ------------------------------ | ------- | ------- | --------------------------- |
| `--token-color-status-success` | #22c55e | #4ade80 | Confirmation, success state |
| `--token-color-status-warning` | #f59e0b | #fbbf24 | Caution, degraded state     |
| `--token-color-status-error`   | #ef4444 | #f87171 | Errors, destructive actions |
| `--token-color-status-info`    | #3b82f6 | #60a5fa | Informational, neutral      |

**Status backgrounds** (subtle tints):

- `--token-color-bg-success` / `--token-color-bg-warning` /
  `--token-color-bg-error` / `--token-color-bg-info`

---

## Contrast Ratios (WCAG 2.2 AA)

| Pair                                    | Ratio  | WCAG   |
| --------------------------------------- | ------ | ------ |
| `fg-default` on `bg-default` (light)    | 18.1:1 | ✅ AAA |
| `fg-default` on `bg-default` (dark)     | 15.8:1 | ✅ AAA |
| `fg-muted` on `bg-default` (light)      | 5.9:1  | ✅ AA  |
| `brand-default` on `bg-default` (light) | 4.6:1  | ✅ AA  |

> 💡 Use
> [WebbAIM Contrast Checker](https://webaim.org/resources/contrastchecker/) when
> adding new color pairs.

---

## Changing the Brand Color

To rebrand:

1. Update `primitive.color.brand.*` values in `design/tokens/tokens.json`
2. Run `node scripts/validate-tokens.js` to verify format
3. Update `src/styles/globals.css` with new `--token-color-brand-*` values
4. Check contrast ratios for the new brand color
5. Update `design/pencil/tokens/color-palette.pen` in Pencil.dev
