# Design System

> The principles, structure, and rules that govern the visual language of this product.
> Read alongside `design/tokens/tokens.json` and `design/accessibility.md`.
> AI agents: load this when generating component code or reviewing UI.

---

## Principles

1. **Tokens first** — every visual decision is a named token, not a hard-coded value
2. **Accessible by default** — WCAG 2.2 AA is the baseline, not a feature
3. **Dark mode native** — designed for dark mode, light mode is equally supported
4. **Motion with intent** — motion communicates state change, not decoration
5. **Consistent > creative** — new patterns only when gaps exist in the system

---

## Component Architecture (Atomic Design)

```
Atoms          → Molecules        → Organisms         → Templates → Pages
(primitives)     (composed atoms)   (complex sections)
──────────────────────────────────────────────────────────────────────────
Button           SearchBar          NavigationBar       DashboardLayout
Input            FormField          DataTable           SettingsLayout
Badge            UserCard           HeroSection
Icon             Dropdown           Sidebar
Avatar           Toast/Alert        Modal
Skeleton         Pagination
```

### Atom Rules
- No business logic
- No side effects
- Fully controlled by props
- Compose using CSS custom properties (tokens)

### Molecule Rules
- Combine 2–4 atoms
- May contain small state (e.g., dropdown open/closed)
- No data fetching

### Organism Rules
- May fetch data
- Define layout structure
- Composed into page templates

---

## Component Contract

Every component MUST:
```tsx
type ComponentProps = ComponentProps<'div'> & {
  // your typed props
};

// 1. Named export
export function ComponentName({ className, ...props }: ComponentProps) {
  return (
    // 2. Root element accepts className for composition
    // 3. data-testid for test targeting
    // 4. Spreads ...props for extensibility
    <div
      className={cn('base-classes', className)}
      data-testid="component-name"
      {...props}
    />
  );
}
```

---

## Component Status Levels

| Status | Meaning |
|--------|---------|
| 🔵 Draft | In design — not for production |
| 🟡 Beta | Implemented but API may change |
| 🟢 Stable | Production-ready, API frozen |
| ⚫ Deprecated | Replaced — remove by [date] |

See `design/component-library.md` for full inventory.

---

## Icon System

**Library:** Lucide React
**Size:** 16px, 20px, 24px only (align to 4px grid)
**Stroke:** 1.5px uniform
**Usage:**
```tsx
import { ArrowRight } from 'lucide-react';
// Decorative: aria-hidden
<ArrowRight size={16} aria-hidden="true" />
// Semantic: needs label
<ArrowRight size={16} aria-label="Next step" />
```

---

## Spacing System

Built on a 4px base grid. Use semantic spacing tokens:

| Token | Value | Use |
|-------|-------|-----|
| `--token-space-xs` | 4px | Icon gaps, tight padding |
| `--token-space-sm` | 8px | Button padding, list gaps |
| `--token-space-md` | 16px | Card padding, section gaps |
| `--token-space-lg` | 24px | Section spacing |
| `--token-space-xl` | 32px | Page section spacing |
| `--token-space-2xl` | 48px | Large section breaks |
| `--token-space-3xl` | 64px | Hero padding, page margins |

---

## Breaking Changes Process

When changing a stable component's API:
1. Mark as `@deprecated` in JSDoc with replacement info
2. Add `console.warn` in development warning the old API
3. Keep old API working for 1 sprint
4. Remove in the following sprint
5. Update `design/component-library.md` status
