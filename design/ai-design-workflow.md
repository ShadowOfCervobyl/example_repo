# AI Design Workflow — Vibe Designing

> The end-to-end process for going from design intent to production-ready
> components using AI tools. Read by design agents and referenced in
> `ai/agents/design-agent.md`.

---

## Overview

Vibe designing is the design counterpart to vibe coding. Instead of writing
design specifications from scratch, you describe the _vibe_, let AI generate
options, then iterate toward the final result.

```
Define Vibe → Generate (AI) → Iterate → Token-Align → Handoff → Ship
```

---

## Phase 1: Define the Vibe

Before opening any tool, write down:

1. **Function:** What does this component/screen do?
2. **Emotional register:** How should users feel? (confident, playful, focused,
   etc.)
3. **Visual constraints:** Which design tokens must be used?
4. **Accessibility requirements:** What ARIA roles, keyboard patterns?
5. **Reference:** Which existing component is most similar?

Capture this in a prompt:

```
Design a [component] for a [context].
It should feel [adjectives from product/brand.md].
Primary color: var(--token-color-brand-default)
Background: var(--token-color-bg-subtle)
Must have: keyboard navigation, focus states, dark mode support.
Reference: similar to [existing component] but for [difference].
```

---

## Phase 2: Generate with v0 / Bolt

### Using v0 (Vercel)

1. Open [v0.dev](https://v0.dev)
2. Paste your vibe prompt (include design brief excerpt)
3. Specify: "Use CSS custom properties for all colors, not Tailwind arbitrary
   values"
4. Generate 3–4 variants
5. Select the closest match

### Quality Gates Before Accepting v0 Output

- [ ] Color values don't contain hex literals (should use `var(--token-...)`)
- [ ] Named export (not default)
- [ ] Has `data-testid` attribute
- [ ] No arbitrary Tailwind values like `bg-[#hex]`

---

## Phase 3: Refine in Cursor

Once the v0 scaffold is in `src/components/`:

```
In Cursor, with .cursor/rules/design.mdc loaded:

"Review this component and:
1. Replace any hard-coded colors with CSS custom properties from design/tokens/tokens.json
2. Add missing ARIA attributes (see design/accessibility.md)
3. Add dark mode support using .dark class token overrides
4. Ensure the component accepts className prop for composition
5. Add data-testid attribute"
```

---

## Phase 4: Design-Token Alignment

Verify all values come from the token system:

```bash
# Search for any hard-coded colors in the component file
grep -E '#[0-9a-fA-F]{3,6}|rgb\(|rgba\(' src/components/your-component.tsx

# Should return no results if token-aligned
```

---

## Phase 5: Accessibility Audit

Run automated checks:

```bash
npm run test:a11y
```

Manual checks (see `design/accessibility.md` for full checklist):

- [ ] Tab through all interactive elements
- [ ] Test with VoiceOver/screen reader
- [ ] Verify 4.5:1 color contrast minimum
- [ ] Test with `prefers-reduced-motion` enabled

---

## Phase 6: Figma Update

If your team maintains a Figma design system:

1. Add the component to Figma
2. Name the frame: `Component/[Name]/[Variant]`
3. Apply Figma Variables matching your CSS tokens (via Token Studio plugin)
4. Add to the component inventory: `design/component-library.md`

**Figma naming convention:**

- Frames: `PascalCase/Variant` (e.g., `Button/Primary`)
- Layers: `kebab-case` (e.g., `button-label`)
- Components: Auto-layout, uses Figma Variables for all colors

---

## Figma → Code (Reverse Flow)

For designs that start in Figma and come to code:

1. Use **Figma Dev Mode** to inspect properties
2. Paste into Cursor with context:
   ```
   Convert this Figma spec to a React component.
   Figma spec: [paste from Dev Mode]
   Map colors to CSS custom properties from design/tokens/tokens.json.
   Follow conventions in .cursor/rules/design.mdc.
   ```
3. Review and token-align as above

---

## Component Library Status Update

After completing a component, update `design/component-library.md`:

```markdown
| ComponentName | 🟢 Stable | [Figma URL] | [Storybook URL] |
```
