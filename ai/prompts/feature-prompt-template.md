# Feature Prompt Template

> Copy this template when requesting a new feature from an AI agent.
> Fill in all sections. The more complete the input, the better the output.
> The agent MUST follow `docs/development-plan.md` — no exceptions.

---

## Feature Request

**Feature Name:** [Name of the feature]
**Related User Story:** [US-XXX from product/user-stories.md]
**Related Personas:** [Which personas does this serve?]
**Scope:** [What IS included] / [What is NOT included — be explicit]

---

## Pre-Flight Checklist (complete before prompting)

- [ ] Wireframe or layout sketch prepared (attach or link)
- [ ] Acceptance criteria defined and unambiguous
- [ ] Data structure / types sketched (even informally)
- [ ] Copy defined for: default, loading, empty, error, success states
- [ ] No new dependencies required (or approval obtained)

---

## Context

```xml
<context>
  <project>Next.js App Router, TypeScript strict, Tailwind CSS + design tokens, shadcn/UI primitives</project>
  <feature_area>[Which part of the codebase — auth, dashboard, settings, etc.]</feature_area>
  <existing_patterns>
    [Reference similar existing components:
    "Similar to UserCard.tsx in src/components/user/ — follow that pattern"]
  </existing_patterns>
  <design_reference>
    [Wireframe file or URL; or describe layout]
  </design_reference>
</context>
```

---

## Interface First (types for approval)

Define the TypeScript interface before requesting implementation. The agent will present this for approval before writing any implementation code.

```ts
// Expected types — agent will refine if needed
export type [FeatureName] = {
  id: string
  // ...
}

export type [FeatureNameProps] = {
  data: [FeatureName]
  // ...
}
```

---

## Requirements

```xml
<requirements>
  <functional>
    <!-- What the feature must DO — one requirement per bullet -->
    - [Requirement 1]
    - [Requirement 2]
  </functional>

  <non_functional>
    - Accessibility: WCAG 2.2 AA (keyboard nav, ARIA, focus management, color contrast)
    - Performance: [Any specific requirement, e.g., no client-side data fetch]
    - Responsive: [Mobile breakpoints, touch targets, etc.]
    - Dark mode: required
  </non_functional>

  <states>
    <!-- Define every state — AI will miss them otherwise -->
    - Default: [What to show normally]
    - Loading: [What to show while fetching]
    - Empty: [What to show when no data]
    - Error: [What to show on failure — user-friendly message]
    - Validation: [Field-level error display]
    - Success: [Confirmation state if applicable]
  </states>

  <copy>
    <!-- All customer-facing strings defined here -->
    - CTA label: "[verb + object]"
    - Empty state: "[name what's missing + offer action]"
    - Error message: "[what happened + what to do next]"
    - Confirmation: "[plain statement + consequences]"
  </copy>
</requirements>
```

---

## Security Considerations

```xml
<security>
  - Auth required: [yes/no — which session check]
  - Input validated: [which fields need Zod validation]
  - Error handling: [must not leak internal state]
  - RLS: [if DB — which tables, which policies]
</security>
```

---

## Design Reference

- Design tokens: `design/tokens/tokens.json`
- Component primitives: `design/design-system-central.md` (shadcn/UI primitives)
- Accessibility: `design/accessibility.md`
- Copy guidelines: `design/design-system-central.md` § Copy guidelines

**Visual notes:** [Any specific UI direction — reference a wireframe file or describe]

---

## Constraints

```xml
<constraints>
  - Use only CSS custom properties from design/tokens/ — no hex colors or arbitrary values
  - Named exports only — no default exports
  - No new npm packages (or specify approved package)
  - All interactive elements must have data-testid attributes
  - Server Component by default — 'use client' only if browser APIs or event handlers required
  - Zod validation on all server action inputs
  - Auth check as first step in every server action
</constraints>
```

---

## Expected Output

```xml
<output_format>
  <files_to_create>
    - src/components/[feature]/FeatureNameComponent.tsx
    - src/components/[feature]/FeatureNameComponent.test.tsx
    - src/lib/actions/feature-name-actions.ts
    - src/lib/validation/feature-name-schema.ts
  </files_to_create>
  <files_to_modify>
    - [list files that need changes]
  </files_to_modify>
  <tests>
    - Happy path: at least 1
    - Edge cases: at least 2
    - Error states: at least 1
    - Coverage contribution: ≥ 80% for new code
  </tests>
</output_format>
```

---

## Acceptance Criteria

- [ ] [Specific, testable criterion 1]
- [ ] [Criterion 2]
- [ ] All states render correctly: default, loading, empty, error, success
- [ ] Types compile without errors (`npm run typecheck`)
- [ ] `npm run lint` passes — zero errors, zero warnings
- [ ] All tests pass (`npm run test`)
- [ ] Coverage ≥ 80%
- [ ] Auth check verified in server action
- [ ] Input validated with Zod
- [ ] Error messages are user-friendly (no raw API or DB errors)
- [ ] Accessible: keyboard, ARIA, color contrast, focus management
- [ ] Dark mode verified

---

*Remove these instructions when using — only send filled-in content to the AI agent.*
