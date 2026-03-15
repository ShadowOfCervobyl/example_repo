# Feature Prompt Template

> Copy this template when requesting a new feature from an AI agent.
> Fill in all sections — the more complete the input, the better the output.

---

## Feature Request

**Feature Name:** [Name of the feature]
**Related User Story:** [US-XXX from product/user-stories.md]
**Related Personas:** [Which personas does this serve?]

---

## Context

```xml
<context>
  <project>Next.js 15 App Router, TypeScript strict, Tailwind CSS + design tokens</project>
  <feature_area>[Which part of the codebase — auth, dashboard, settings, etc.]</feature_area>
  <existing_patterns>
    [Reference to similar existing components or patterns, e.g., 
    "Similar to how UserCard.tsx handles the user object in src/components/user/"]
  </existing_patterns>
</context>
```

---

## Requirements

```xml
<requirements>
  <functional>
    <!-- What the feature must DO -->
    - [Requirement 1]
    - [Requirement 2]
  </functional>
  
  <non_functional>
    <!-- Quality requirements -->
    - Accessibility: WCAG 2.2 AA (keyboard nav, screen reader, color contrast)
    - Performance: [Any specific perf requirement]
    - Mobile: [Responsive behavior needed]
  </non_functional>
  
  <error_states>
    <!-- Define every error state explicitly — AI will miss these otherwise -->
    - Loading state: [What to show]
    - Empty state: [What to show when no data]
    - Error state: [What to show on failure]
    - Validation errors: [Field-level error display]
  </error_states>
</requirements>
```

---

## Design Reference

- Design brief: `design/design-brief.md`
- Design tokens: `design/tokens/tokens.json`
- Component patterns: `design/component-library.md`
- Figma frame: [Figma URL if available]

**Visual notes:** [Any specific UI direction]

---

## Constraints

```xml
<constraints>
  - Use only CSS custom properties from design/tokens/ — no hex colors
  - Named exports only — no default exports
  - No new npm packages
  - All interactive elements must have data-testid attributes
  - Server Component by default — add 'use client' only if needed
</constraints>
```

---

## Expected Output

```xml
<output_format>
  - Files to create: [list]
  - Files to modify: [list]
  - Test file: Yes — include a .test.tsx with at least happy path + one edge case
  - Storybook story (optional): [yes/no]
</output_format>
```

---

## Acceptance Criteria

- [ ] [Specific, testable criterion 1]
- [ ] [Criterion 2]
- [ ] Types compile without errors
- [ ] `npm run lint` passes
- [ ] Tests pass

---

*Remove these instructions when using — only send filled-in content to the AI agent.*
