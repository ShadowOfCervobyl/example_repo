# Design Agent Workflow

> Use this playbook when asking an AI agent to design a new screen, component,
> or update an existing design. Works with Pencil.dev (canvas) + Cursor (code
> sync) + Claude Code (orchestration).

---

## Trigger Condition

Use when: "Design [screen/component] for [user story/feature]"

---

## Phase 1: Load Design Context

Load `impeccable` or `frontend-design` skill first when available (`§11`).

```bash
# Files to load before designing (progressive — not all at once)
cat design/design-brief.md          # Brand personality & visual direction
cat design/design-system-central.md  # Component architecture rules
cat design/tokens/tokens.json       # Color, spacing, typography tokens
cat design/accessibility.md         # WCAG requirements
cat design/component-library.md     # Existing components (don't duplicate)
```

**State user story context:**

```
For user story: US-XXX (paste from product/user-stories.md)
Target persona: [Persona Name from product/user-personas.md]
```

---

## Phase 2: Define Design Intent

Before touching Pencil.dev, articulate:

```markdown
## Design Intent: [Screen/Component Name]

**Function:** [What does this screen/component DO?] **Emotion:** [How should
users FEEL? Confident / Calm / Excited / Focused] **Key actions:** [Top 1–3
things user does here] **Constraints:**

- Tokens: [Which specific tokens are most relevant]
- Existing patterns: [Which component in component-library.md is closest]
- Responsive: [Mobile-first — key viewport behaviors]
- Accessibility: [Specific a11y needs]
```

---

## Phase 3: Generate in Pencil.dev

Open Pencil.dev in Cursor, use this prompt pattern:

```
Design a [name] for a [product type] application.

Visual style: [pull adjectives from design-brief.md]
Primary color: var(--token-color-brand-default) = #2563eb
Background: var(--token-color-bg-default)
Font: Inter (400, 500, 600, 700)

Include:
- [Key UI element 1]
- [Key UI element 2]
- Empty state variant
- Error state variant (if applicable)
- Loading skeleton (if showing data)

Accessibility:
- Keyboard navigable
- Focus rings visible (2px solid var(--token-color-border-focus))
- Sufficient contrast (≥4.5:1 for body text)

Generate 2 layout variants for review.
```

Save the `.pen` file to: `design/pencil/screens/[name].pen`

---

## Phase 4: Export & Align

```bash
# Export Pencil.dev canvas to React component
pencil export design/pencil/screens/[name].pen --out src/components/[feature]/

# Verify no hard-coded colors leaked in
grep -rE '#[0-9a-fA-F]{3,6}|rgb\(' src/components/[feature]/

# If found, replace with token variables from src/styles/globals.css
```

---

## Phase 5: Accessibility Audit

```tsx
// ✅ After implementing, verify in tests:
it("meets WCAG 2.2 AA", async () => {
  const { container } = render(<ScreenName />);
  const results = await axe(container);
  expect(results).toHaveNoViolations();
});
```

Manual: Tab through all interactive elements, test with VoiceOver.

---

## Phase 6: Report

```markdown
## Completed: [Screen/Component Name] Design

### Created

- `design/pencil/screens/[name].pen` — Pencil.dev source
- `src/components/[feature]/ScreenName.tsx`
- `src/components/[feature]/ScreenName.test.tsx`

### Design Decisions

- [Key decision and why]

### Component Library Update

- Added [ComponentName] to design/component-library.md as 🟡 Beta

### Open Questions

- [ ] [Any design question needing human input]
```
