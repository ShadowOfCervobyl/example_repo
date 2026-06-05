# Design System — Central Reference

> The single source of truth for all visual decisions across every surface. AI
> agents: read this before generating any component, layout, or styling code.
> Product teams: read this before speccing any UI change.

---

## Scope

This design system governs **all surfaces** without exception:

| Surface             | Examples                                       |
| ------------------- | ---------------------------------------------- |
| Web app             | Authenticated product pages, dashboards, forms |
| Admin               | Internal tooling and management interfaces     |
| Marketing           | Landing pages, pricing, blog, public routes    |
| Transactional email | Confirmation, notification, alert templates    |
| Mobile              | React Native / Expo app screens                |

Do not create surface-specific color palettes, spacing scales, or type ramps
outside this system. If a surface has a gap, add the token here first, then
consume it.

---

## Foundation: shadcn/UI

Primitive components are built on **shadcn/UI** (Radix UI + Tailwind CSS).

**How it works:**

- Copy component code into `src/components/ui/` — you own the code, not a
  black-box package
- Customise via design tokens in `design/tokens/tokens.json` — never override
  with arbitrary values
- Radix UI provides headless semantics: focus trapping, keyboard navigation,
  ARIA roles are correct by default
- Tailwind + CSS custom properties style the token layer on top

**Rule:** Prefer shadcn primitives over building from scratch. When a primitive
doesn't exist in shadcn, check Radix UI first. When neither covers the need,
build a new primitive following the component contract below.

---

## Tokens — Source of Truth

**File:** `design/tokens/tokens.json` (W3C DTCG format)

All visual values — color, spacing, radius, shadow, typography, motion timing,
z-index — live here. No hard-coded values anywhere in code.

### Token tiers

| Tier          | Purpose                                                          | Example                                      |
| ------------- | ---------------------------------------------------------------- | -------------------------------------------- |
| **Primitive** | Raw values; never used directly in components                    | `color.blue.500 = #3b82f6`                   |
| **Semantic**  | Intent-based aliases used in components                          | `color.interactive.default → color.blue.500` |
| **Component** | Component-scoped overrides when semantic tokens are insufficient | `button.background.primary`                  |

Always prefer semantic tokens. Component tokens only when semantic tokens do not
express the intent precisely.

### Validate before committing

```bash
npm run validate-tokens
```

Token changes must be committed in the same PR as code that uses them.

### Token in CSS (web)

```css
/* Generated from tokens.json in src/styles/globals.css — use --token-* names */
:root {
  --token-color-brand-default: #2563eb;
  --token-space-md: 16px;
  --token-radius-md: 6px;
}
```

### Token in email

Transactional emails use inline styles mapped from the same token set via a
generated theme file (e.g., `src/lib/email/theme.ts`). Never hardcode colors or
spacing in email templates.

### Token in mobile

Mobile consumes tokens via a generated constants file (e.g.,
`apps/mobile/constants/tokens.ts`). Run the sync script when tokens change.

---

## Component Architecture

Atomic Design with shadcn/UI primitives:

```
Primitives (shadcn/UI atoms)
  → Composed UI (Molecules)
    → Feature sections (Organisms)
      → Page layouts (Templates)
        → Routes (Pages)
```

### Primitives (`src/components/ui/`)

From shadcn/UI: `Button` · `Input` · `Textarea` · `Select` · `Checkbox` ·
`Radio` · `Switch` · `Badge` · `Card` · `Dialog` · `DropdownMenu` · `Sheet` ·
`Tabs` · `Toast` · `Tooltip` · `Avatar` · `Skeleton` · `Separator` · `Label` ·
`Alert`

Rules:

- No business logic
- No data fetching
- Fully prop-driven
- Accessible by default (Radix handles ARIA/keyboard)

### Composed UI (`src/components/[feature]/`)

Combinations of primitives with small local state:

`SearchBar` · `FormField` · `UserCard` · `Combobox` · `DatePicker` ·
`FileUpload` · `EmptyState` · `Pagination` · `DataTable`

Rules:

- May have open/closed or input state
- No server calls
- Props-driven API with sensible defaults

### Feature sections

Data-aware sections composed into pages:

`NavigationBar` · `Sidebar` · `HeroSection` · `PricingTable` · `CommandPalette`

May fetch data in Server Components. Define layout structure.

---

## Component Contract

Every component must satisfy this contract:

```tsx
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

type ExampleCardProps = ComponentProps<"div"> & {
  title: string;
  description?: string;
};

export function ExampleCard({
  title,
  description,
  className,
  ...props
}: ExampleCardProps) {
  return (
    <div
      className={cn("base-layout-classes", className)}
      data-testid="example-card"
      {...props}
    >
      <h3>{title}</h3>
      {description && <p>{description}</p>}
    </div>
  );
}
```

Checklist for every component:

- [ ] Named export
- [ ] Accepts `className` for Tailwind composition
- [ ] Forwards `ref` if wrapping a native element
- [ ] `data-testid` in kebab-case
- [ ] Handles `disabled` and `aria-disabled` for interactive elements
- [ ] Co-located `Component.test.tsx`

---

## CSS and Styling Rules

- Tailwind utilities for layout (`flex`, `grid`, `p-4`, `gap-2`)
- CSS custom properties (semantic tokens) for all colors, spacing, and brand
  values
- `cn()` helper for conditional class lists
- Never Tailwind arbitrary values (`bg-[#hex]`, `p-[13px]`) — create a token
  first
- Never mix inline `style` and Tailwind for the same property

---

## Copy and Content Guidelines

### Voice and tone

- **Direct:** say what you mean in the fewest words. No filler.
- **Human:** write as a person, not a system. "Something went wrong" > "Error
  500".
- **Helpful:** every error tells the user what happened AND what to do next.
- **Consistent:** use the same term for the same thing everywhere. Update
  `docs/glossary.md` when introducing new product terms.

### Micro-copy standards

| Surface              | Rule                                                                             |
| -------------------- | -------------------------------------------------------------------------------- |
| CTA buttons          | Verb + object: "Save changes", "Create account", "Continue"                      |
| Empty states         | Name what's missing + offer an action: "No projects yet — create your first one" |
| Error messages       | What happened + what to do: "Email already in use — try signing in instead"      |
| Confirmation dialogs | Plain statement + consequences: "Delete this project? This cannot be undone."    |
| Loading states       | Verb phrase: "Loading projects…", "Saving changes…"                              |
| Tooltips             | One sentence; no trailing punctuation                                            |

### Copy rules

- Never expose raw API error strings, stack traces, or DB error messages in the
  UI
- Map all internal errors to user-friendly messages before rendering
- All AI-generated copy is a draft — review against voice guidelines before
  shipping
- Placeholder text (`lorem ipsum`) must never ship to production
- Consistency: all occurrences of a product term must match `docs/glossary.md`

### Wireframe before prompting

Define layout and copy structure before generating UI code. Provide:

1. A wireframe sketch (Excalidraw, Figma, or annotated screenshot)
2. Copy for all states: default, loading, empty, error, success

Tell the agent: "follow this layout exactly." Without this, AI defaults to
generic SaaS patterns.

---

## Accessibility (Non-Negotiable)

Full reference: `design/accessibility.md`

- All `<img>` must have meaningful `alt` (or `alt=""` for decorative)
- All `<button>` must have visible text or `aria-label`
- All `<input>` must have an associated `<label>` or `aria-labelledby`
- Color contrast: ≥ 4.5:1 for normal text, ≥ 3:1 for large text (WCAG 2.2 AA)
- Modals must trap focus and close on Escape
- All interactive elements reachable by keyboard in logical tab order
- Use correct HTML semantics before adding ARIA

---

## Dark Mode

Use semantic tokens — never primitives in components:

```css
/* ✅ Adapts per theme — --token-* from src/styles/globals.css */
color: var(--token-color-fg-default);

/* ❌ Fixed — breaks dark mode */
color: #0f172a;
```

Test both modes before every UI PR.

---

## Motion and Animation

```css
@media (prefers-reduced-motion: no-preference) {
  .animated {
    transition: opacity 0.15s ease-out;
  }
}
```

Motion tokens: `--motion-duration-fast` · `--motion-duration-base` ·
`--motion-easing-standard`

Rules:

- Gate all animation behind `prefers-reduced-motion: no-preference`
- Motion communicates state change — never for decoration
- Maximum: 300ms for UI feedback; 500ms for page transitions

---

## Icon System

**Library:** Lucide React (web) · Lucide React Native (mobile) **Sizes:** 16px,
20px, 24px only (4px grid) **Stroke:** 1.5px

```tsx
// Decorative
<ArrowRight size={16} aria-hidden="true" />

// Semantic
<ArrowRight size={16} aria-label="Go to next step" />
```

Brand logos use dedicated brand components — not Lucide.

---

## Typography

Reference: `design/typography.md`

Tokens: `--font-size-xs` through `--font-size-4xl` ·
`--font-weight-regular / medium / semibold / bold` ·
`--line-height-tight / base / relaxed`

Rules:

- Use type scale tokens — no arbitrary `text-[13px]`
- One `<h1>` per page; `<h2>` through `<h6>` in logical order
- Body copy: `--font-size-base` (16px equivalent)

---

## Component Status Lifecycle

| Status     | Meaning                           |
| ---------- | --------------------------------- |
| Draft      | In design — not for production    |
| Beta       | Implemented; API may change       |
| Stable     | Production-ready; API frozen      |
| Deprecated | Replaced — do not use in new code |

Inventory: `design/component-library.md`

---

## Breaking Changes Process

When changing a stable component's public API:

1. Mark the old API as `@deprecated` in JSDoc with the replacement
2. Add a `console.warn` in development that surfaces the deprecation to callers
3. Keep the old API working for one sprint (backward-compatible transition
   period)
4. Remove the old API in the following sprint
5. Update the component status in `design/component-library.md`

---

## Design Anti-Patterns

These are community-validated failure modes:

| Anti-pattern                                | Why it fails                                                                  |
| ------------------------------------------- | ----------------------------------------------------------------------------- |
| Copying Dribbble styles without purpose     | Aesthetic that doesn't match users' expectations creates cognitive dissonance |
| Letting AI set the first design direction   | Defaults to generic SaaS template patterns — always provide a brief           |
| Fixing UI only in code                      | Sketch layout first; code the logic second                                    |
| Hard-coding a single color or spacing value | Creates drift — impossible to fix in dark mode or across surfaces             |
| Mixing design token tiers                   | Using primitives in components bypasses theming                               |
| Skipping design tokens entirely             | Every screen ends up slightly different — irreversible at scale               |
| Generating UI without defining copy first   | Placeholder text ships or states are forgotten                                |
| Animating everything                        | Motion adds cognitive load; use it only to communicate state                  |
