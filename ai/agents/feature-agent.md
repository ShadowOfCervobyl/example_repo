# Feature Agent Workflow

> Step-by-step process for building a new feature. Use when prompted: "Build
> [feature] as described in US-XXX" Reference `docs/development-plan.md` for the
> complete implementation contract.

---

## Phase 0: Preparation (before touching files)

```bash
# 1. Create a git checkpoint FIRST
git add -A && git commit -m "checkpoint: before [feature-name]"

# 2. Load context (skills-first — docs/development-plan.md §11)
# Domain skill if applicable → CLAUDE.md + development-plan + codebase-map + gotchas

# 3. Read the user story
grep -A 30 "US-XXX" product/user-stories.md

# 4. Read the PRD context for the feature area
# product/PRD.md

# 5. Declare focus scope
# "Focus ONLY on [feature name]. Do not touch any other file or module."
```

**Output of Phase 0:** Confirm understanding by restating:

- What the user wants
- The acceptance criteria
- Any ambiguities that need clarification

**Stop and ask** if:

- The user story is missing acceptance criteria
- Requirements are contradictory
- Scope is larger than described

---

## Phase 1: Data and Interface (approve before implementing)

**Never write implementation before the interface is approved.**

### 1a. Data structure first

If the feature involves new data, define the entity before any UI:

```ts
// src/types/[domain].types.ts — present for approval
export type FeatureName = {
  id: string;
  createdAt: Date;
  // all fields defined
};
```

If a schema change is needed: stop and get human approval — schema changes are
human-owned.

### 1b. Define all TypeScript interfaces

Define props, function signatures, and return types in isolation:

```ts
// Define the complete API surface — no implementation yet
export type FeatureNameProps = {
  data: FeatureName;
  onAction: (id: string) => void;
};

export function FeatureNameComponent(props: FeatureNameProps): JSX.Element;
```

### 1c. Present for approval

**Wait for human "proceed" before writing any implementation.**

```
## Interface: [Feature Name]

### Types defined
- `FeatureName` in `src/types/feature-name.types.ts`

### Component API
- `FeatureNameComponent({ data, onAction })` in `src/components/feature/`

### Data flow
- Server Component fetches `FeatureName[]` in page
- Passes to `FeatureNameComponent`
- `FeatureNameComponent` calls server action on interaction

Proceed with implementation? [yes/no/corrections]
```

---

## Phase 2: Plan

After interface approval, plan the full implementation:

```markdown
## Plan: [Feature Name]

### Git checkpoint (done in Phase 0)

✓ checkpoint: before [feature-name]

### Files to CREATE

- `src/components/[feature]/FeatureNameComponent.tsx`
- `src/components/[feature]/FeatureNameComponent.test.tsx`
- `src/lib/actions/feature-name-actions.ts`
- `src/lib/validation/feature-name-schema.ts`

### Files to MODIFY

- `src/types/feature-name.types.ts` — types defined in Phase 1
- `src/app/[route]/page.tsx` — add component

### Security considerations

- [ ] Auth check in server action
- [ ] Zod validation on all inputs
- [ ] Error messages don't leak internal state

### Test plan

- Happy path: [describe]
- Edge case 1: [empty state]
- Edge case 2: [error state]
- Edge case 3: [validation failure]

### Steps

1. Write failing tests (red)
2. Implement server action with Zod validation
3. Implement Server Component
4. Implement Client Component if needed
5. Verify all checks pass

Proceed? [yes to execute]
```

---

## Phase 3: Implement (test-first)

### 3a. Write failing tests first

```tsx
// src/components/[feature]/FeatureNameComponent.test.tsx
describe("FeatureNameComponent", () => {
  it("renders with required props", () => {
    /* ... */
  });
  it("handles empty state", () => {
    /* ... */
  });
  it("shows error on failure", async () => {
    /* ... */
  });
  it("calls onAction with correct ID on click", async () => {
    /* ... */
  });
});
```

Run `npm run test` — confirm tests fail.

### 3b. Implement minimal code

```tsx
// src/lib/actions/feature-name-actions.ts
"use server";

import { z } from "zod";
import { getSession } from "@/lib/auth";

const InputSchema = z.object({ id: z.string().uuid() });

export async function featureAction(input: unknown) {
  const session = await getSession();
  if (!session?.user) throw new Error("Unauthorised");

  const { id } = InputSchema.parse(input);
  // ... implementation
}
```

```tsx
// src/components/[feature]/FeatureNameComponent.tsx
import type { FeatureNameProps } from "@/types/feature-name.types";
import { cn } from "@/lib/utils";

export function FeatureNameComponent({
  data,
  onAction,
  className,
}: FeatureNameProps) {
  return (
    <div className={cn("base-classes", className)} data-testid="feature-name">
      {/* implementation */}
    </div>
  );
}
```

### 3c. Verify tests pass

```bash
npm run test
```

---

## Phase 4: Quality Gates

```bash
npm run typecheck    # zero errors
npm run lint         # zero errors, zero warnings
npm run test         # all pass, coverage ≥ 80%
npm run ci:push      # full local pipeline — must pass before PR
```

---

## Phase 5: Hygiene

Before opening the PR:

- [ ] No `console.log`, `debugger`, or test-only code
- [ ] No placeholder TODOs — complete or remove
- [ ] No committed build artifacts
- [ ] `ai/context/codebase-map.md` updated if new directories created
- [ ] `ai/context/gotchas.md` updated if a new footgun was found
- [ ] Docs updated for shipped contracts

---

## Phase 6: Report

```markdown
## Completed: [Feature Name]

### Created

- `src/components/[feature]/FeatureNameComponent.tsx`
- `src/components/[feature]/FeatureNameComponent.test.tsx` — N tests
- `src/lib/actions/feature-name-actions.ts`

### Modified

- `src/types/feature-name.types.ts` — added FeatureName type
- `src/app/[route]/page.tsx` — wired component

### Security Review

- Auth check: ✓ session verified in server action
- Input validation: ✓ Zod schema on all inputs
- Error handling: ✓ user-friendly messages, no stack traces to client

### Assumptions Made

- [any]

### Tests

- N unit tests; N integration tests
- Coverage: X% (was Y% before)

### Suggested Next Steps

- [ ] E2E test for the critical flow
- [ ] Accessibility audit
```
