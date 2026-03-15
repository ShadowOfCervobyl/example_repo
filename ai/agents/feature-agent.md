# Feature Agent Workflow

> This playbook defines the step-by-step process an AI agent should follow to build a new feature.
> Reference this when using Claude Code (`claude --plan`) or Cursor Agent mode.

---

## Trigger Condition
Use this workflow when: "Build [feature] as described in US-XXX"

---

## Phase 1: Understand

```bash
# 1. Read the user story
cat product/user-stories.md | grep -A 30 "US-XXX"

# 2. Read the PRD context
cat product/PRD.md

# 3. Read relevant persona
cat product/user-personas.md
```

**Output of Phase 1:** Confirm understanding by restating:
- What the user wants
- The acceptance criteria
- Any ambiguities that need clarification

**Stop and ask** if:
- The user story is missing acceptance criteria
- There are contradictory requirements
- The scope is larger than expected

---

## Phase 2: Plan

Generate a plan before touching files.

```markdown
## Plan: [Feature Name]

### Files to CREATE
- `src/components/[feature]/ComponentName.tsx`
- `src/components/[feature]/ComponentName.test.tsx`

### Files to MODIFY
- `src/types/index.ts` — add [TypeName] type
- `src/app/[route]/page.tsx` — import and use component

### Dependencies on AI context
- Design tokens: `design/tokens/tokens.json`
- Accessibility: `design/accessibility.md`

### Steps
1. Define TypeScript types in `src/types/`
2. Create the server component
3. Create the client sub-component (if needed)
4. Write unit tests
5. Update codebase-map.md

### Assumptions
- [List any assumptions about unclear requirements]
```

**Wait for human "proceed" before executing.**

---

## Phase 3: Implement

### 3a. Types first
Define all TypeScript types before writing component logic.
```ts
// src/types/index.ts — add
export type FeatureName = {
  id: string;
  // ...
};
```

### 3b. Server component
```tsx
// src/components/[feature]/FeatureName.tsx
import type { FeatureName } from '@/types';
// ... Server Component body
```

### 3c. Client sub-component (only if needed)
```tsx
'use client';
// Only interactive/stateful parts
```

### 3d. Add data-testid attributes
Every interactive or meaningful element needs `data-testid="kebab-case-name"`.

---

## Phase 4: Test

```tsx
// src/components/[feature]/FeatureName.test.tsx
import { render, screen } from '@testing-library/react';
import { FeatureName } from './FeatureName';

describe('FeatureName', () => {
  it('renders with required props', () => {
    render(<FeatureName data={mockData} />);
    expect(screen.getByTestId('feature-name')).toBeInTheDocument();
  });

  it('handles empty state', () => {
    render(<FeatureName data={[]} />);
    expect(screen.getByText(/no items/i)).toBeInTheDocument();
  });
});
```

---

## Phase 5: Verify

```bash
npm run typecheck    # Must pass
npm run lint        # Must pass
npm run test        # All tests pass
```

---

## Phase 6: Report

```markdown
## Completed: [Feature Name]

### Created
- `src/components/[feature]/ComponentName.tsx`
- `src/components/[feature]/ComponentName.test.tsx` (N tests)

### Modified
- `src/types/index.ts` — added FeatureName type

### Assumptions Made
- [List any]

### Suggested Next Steps
- [ ] Add Storybook story
- [ ] Wire to real data source (currently uses mock)
- [ ] E2E test in Playwright
```
