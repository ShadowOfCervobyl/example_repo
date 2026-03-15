# Design Tokens — Usage Guide

> The `tokens.json` file is the single source of truth for all visual decisions.
> This guide explains how to use tokens in code, Figma, and when prompting AI tools.

---

## Structure

Tokens are organized in 3 layers:

```
primitive    →    semantic    →    component
(raw values)   (role-based)    (component-specific)
```

**Rule:** In components and CSS, only reference **semantic** tokens (or component tokens).
Never reference primitive tokens directly in UI code — semantic tokens are what carry meaning.

### Example
```css
/* ❌ Wrong — brittle, meaningless */
color: #2563eb;

/* ❌ Still wrong — primitive, no semantic meaning */
color: var(--primitive-color-brand-600);

/* ✅ Correct — semantic, expresses intent */
color: var(--token-color-brand-default);
```

---

## CSS Custom Properties

Design tokens are mapped to CSS custom properties in `src/styles/globals.css`.
Naming convention: `--token-[category]-[sub]-[name]`

```css
:root {
  /* Backgrounds */
  --token-color-bg-default: #ffffff;
  --token-color-bg-subtle:  #f8fafc;
  --token-color-bg-muted:   #f1f5f9;

  /* Foreground / Text */
  --token-color-fg-default: #0f172a;
  --token-color-fg-muted:   #64748b;

  /* Brand */
  --token-color-brand-default: #2563eb;
  --token-color-brand-hover:   #1d4ed8;

  /* Status */
  --token-color-status-success: #22c55e;
  --token-color-status-error:   #ef4444;

  /* Space */
  --token-space-component-md: 16px;
  --token-space-layout-lg:    96px;
}

/* Dark mode overrides */
.dark {
  --token-color-bg-default: #0f172a;
  --token-color-fg-default: #f8fafc;
  /* ... */
}
```

---

## Figma Variables Mapping

| Token Path | Figma Variable | Figma Collection |
|-----------|---------------|-----------------|
| `semantic.color.background.default` | `Color/Background/Default` | Semantic |
| `semantic.color.brand.default` | `Color/Brand/Default` | Semantic |
| `primitive.space.4` | `Space/4` | Primitive |

**Syncing tokens to Figma:**
1. Use [Token Studio](https://tokens.studio/) Figma plugin
2. Connect to `design/tokens/tokens.json`
3. Sync both directions — Figma → JSON → CSS

---

## Tailwind CSS Integration

Map tokens to Tailwind theme in `tailwind.config.ts`:

```ts
import type { Config } from 'tailwindcss';

export default {
  theme: {
    extend: {
      colors: {
        brand: {
          default: 'var(--token-color-brand-default)',
          hover:   'var(--token-color-brand-hover)',
          subtle:  'var(--token-color-brand-subtle)',
        },
        bg: {
          default: 'var(--token-color-bg-default)',
          subtle:  'var(--token-color-bg-subtle)',
        },
      },
      borderRadius: {
        sm:   'var(--token-radius-sm)',
        md:   'var(--token-radius-md)',
        lg:   'var(--token-radius-lg)',
      },
    },
  },
} satisfies Config;
```

Then use in components: `className="bg-brand-subtle text-brand-default"`

---

## AI Prompting with Tokens

When asking AI to generate UI components, include token constraints:

```
Use only these design token CSS custom properties for colors:
- Background: var(--token-color-bg-default), --token-color-bg-subtle
- Text: var(--token-color-fg-default), --token-color-fg-muted
- Brand: var(--token-color-brand-default)
- Border: var(--token-color-border-default)
- Status: var(--token-color-status-[success|error|warning|info])

Do NOT use hex colors, rgb(), or Tailwind arbitrary values.
```
