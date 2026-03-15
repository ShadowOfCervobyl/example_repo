# Testing Guide

> Philosophy, conventions, and tooling for the test suite.
> Read before writing tests. AI agents: load this when tasked with writing or fixing tests.

---

## Testing Philosophy

We follow the **Testing Pyramid**:

```
        /\
       /E2E\          ← Few, high-value, slow (Playwright)
      /──────\
     /Integr- \       ← Some, API + DB (Vitest + real DB)
    /──────────\
   / Unit Tests \     ← Many, fast, isolated (Vitest + Testing Library)
  /──────────────\
```

**Guiding principles:**
1. **Test behavior, not implementation** — test what users see, not internal state
2. **Tests are documentation** — a test should read like a requirement
3. **Fast feedback** — unit tests run in < 5s, full suite in < 60s
4. **Co-locate when possible** — `ComponentName.test.tsx` next to `ComponentName.tsx`

---

## Test Tooling

| Tool | Version | Purpose |
|------|---------|---------|
| **Vitest** | 3.x | Unit + integration test runner |
| **@testing-library/react** | 16.x | Component rendering and queries |
| **@testing-library/user-event** | 14.x | Simulate real user interactions |
| **Playwright** | 1.x | E2E browser tests |
| **axe-core / @axe-core/playwright** | 4.x | Automated accessibility testing |
| **msw (Mock Service Worker)** | 2.x | API mocking |

---

## Running Tests

```bash
npm run test              # Unit tests (watch mode off)
npm run test:watch        # Unit tests (watch mode)
npm run test:coverage     # With coverage report
npm run test:e2e          # Playwright E2E tests
npm run test:e2e:ui       # Playwright UI mode (visual)
npm run test:a11y         # Accessibility tests
```

---

## Unit Test Conventions

### File location
```
src/components/user/UserCard.tsx
src/components/user/UserCard.test.tsx   ← co-located
tests/unit/lib/formatDate.test.ts       ← for lib utilities
```

### Test structure
```typescript
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ComponentName } from './ComponentName';

// Mock external deps at module level
vi.mock('@/lib/api', () => ({ fetchUser: vi.fn() }));

describe('ComponentName', () => {
  // Test happy path first
  it('renders with required props', () => {
    render(<ComponentName title="Test" />);
    expect(screen.getByText('Test')).toBeInTheDocument();
  });

  // Then edge cases
  it('handles empty state', () => {
    render(<ComponentName items={[]} />);
    expect(screen.getByText(/no items/i)).toBeInTheDocument();
  });

  // Then error states
  it('shows error message on failure', async () => {
    const user = userEvent.setup();
    render(<ComponentName />);
    await user.click(screen.getByRole('button', { name: /submit/i }));
    expect(screen.getByRole('alert')).toBeInTheDocument();
  });
});
```

### Query priority (Testing Library)
Use queries in this order (most semantic → least):
1. `getByRole` — most preferred (mirrors how screen readers work)
2. `getByLabelText` — form elements
3. `getByPlaceholderText` — only when label isn't available
4. `getByText` — visible text
5. `getByTestId` — last resort (use `data-testid`)

---

## Coverage Targets

| Category | Target |
|----------|--------|
| Statements | > 80% |
| Branches | > 75% |
| Functions | > 80% |
| Lines | > 80% |

**100% coverage is NOT the goal.** Focus coverage on:
- Business logic utilities in `src/lib/`
- Complex UI components with multiple states
- Authentication flows
- Data transformation functions

---

## What NOT to Test

- Implementation details (component state, internal function calls)
- Third-party library behavior
- Static content that never changes
- Types (TypeScript tests these at compile time)
