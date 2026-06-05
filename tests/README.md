# Testing Guide

> Philosophy, conventions, and tooling for the test suite. Read before writing
> tests. AI agents: load this when tasked with writing or fixing tests.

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

1. **Test behavior, not implementation** — test what users see, not internal
   state
2. **Tests are documentation** — a test should read like a requirement
3. **Fast feedback** — unit tests run in < 5s, full suite in < 60s
4. **Co-locate when possible** — `ComponentName.test.tsx` next to
   `ComponentName.tsx`

---

## Test Tooling

| Tool                                | Version | Purpose                         |
| ----------------------------------- | ------- | ------------------------------- |
| **Vitest**                          | 3.x     | Unit + integration test runner  |
| **@testing-library/react**          | 16.x    | Component rendering and queries |
| **@testing-library/user-event**     | 14.x    | Simulate real user interactions |
| **Playwright**                      | 1.x     | E2E browser tests               |
| **axe-core / @axe-core/playwright** | 4.x     | Automated accessibility testing |
| **msw (Mock Service Worker)**       | 2.x     | API mocking                     |

---

## Local CI tiers

Quality gates are tiered so commits stay fast and pushes catch CI failures
early. Full reference: `docs/development-plan.md` §9.

| Tier       | Command             | When                                                                                                            |
| ---------- | ------------------- | --------------------------------------------------------------------------------------------------------------- |
| 1 — Commit | `npm run ci:commit` | Husky pre-commit: lint-staged + typecheck                                                                       |
| 2 — Push   | `npm run ci:push`   | Husky pre-push: format, lint, typecheck, unit + integration tests, coverage ≥80%, deadcode, tokens, a11y, build |
| 3 — Pre-PR | `npm run ci:pr`     | Manual: `ci:push` + smoke E2E (`@smoke`) + `npm audit`                                                          |

Smoke E2E runs locally on push; the full sharded E2E suite runs in GitHub
Actions on PRs to `staging` and `main` only.

---

## Running Tests

```bash
npm run test              # Unit tests (watch mode off)
npm run test:watch        # Unit tests (watch mode)
npm run test:coverage     # Unit tests with coverage report
npm run test:integration  # Integration tests (API + DB)
npm run test:e2e          # Playwright E2E and regression tests
npm run test:e2e:ui       # Playwright UI mode (visual debugger)
npm run test:a11y         # Accessibility tests
```

### Running a single shard locally

```bash
# Run shard 1 of 4 (Vitest)
npm run test -- --shard=1/4

# Run shard 2 of 4 (Playwright)
npx playwright test --shard=2/4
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

## Coverage Floor

| Category   | Minimum (CI fails below this) |
| ---------- | ----------------------------- |
| Statements | **80%**                       |
| Branches   | **80%**                       |
| Functions  | **80%**                       |
| Lines      | **80%**                       |

**The floor is not the goal** — aim higher. 100% is not required, but 80% is a
hard gate. Never lower this threshold to make CI pass; add tests instead.

Focus coverage on:

- Business logic utilities in `src/lib/`
- Complex UI components with multiple states
- Authentication and session flows
- Data transformation functions
- Server actions and API routes

---

## Integration Tests

Integration tests verify that real subsystems work together: API routes, server
actions, database queries, and third-party service integrations.

**Location:** `tests/integration/`

**Naming:** `[feature].integration.test.ts`

**Rules:**

- Run against a real (test) database — do not mock the DB in integration tests
- Use test fixtures and seed data — never depend on production data
- Clean up created records in `afterEach` or `afterAll`
- Do not use `vi.mock` for the database or ORM layer

```typescript
// tests/integration/users.integration.test.ts
describe("POST /api/users", () => {
  it("creates a user and returns 201", async () => {
    const res = await fetch("/api/users", {
      method: "POST",
      body: JSON.stringify({ email: "test@example.com", name: "Test" }),
    });
    expect(res.status).toBe(201);
    // Clean up
    await db.users.delete({ where: { email: "test@example.com" } });
  });
});
```

---

## Regression Tests

Regression tests ensure previously working behavior does not break. They are a
subset of E2E tests that explicitly target critical user flows and historical
bug scenarios.

**Location:** `tests/e2e/` — use the `regression/` subdirectory or the
`.regression.spec.ts` suffix

**When to add a regression test:**

- A bug is fixed: write an E2E test that would have caught it
- A critical flow is verified manually before each release: automate it
- A stakeholder says "we can never break X": capture X as a regression test

```typescript
// tests/e2e/regression/checkout-flow.regression.spec.ts
test("user can complete checkout after adding item to cart", async ({
  page,
}) => {
  // This test was added after the cart-total regression in v1.2
  await page.goto("/products");
  await page.getByRole("button", { name: "Add to cart" }).first().click();
  await page.getByRole("link", { name: "Checkout" }).click();
  await expect(
    page.getByRole("heading", { name: "Order summary" }),
  ).toBeVisible();
});
```

---

## Test Sharding

Sharding splits the test suite across parallel workers in CI, reducing total
wall-clock time. Both Vitest and Playwright support sharding natively.

### How it works

- CI runs 4 parallel shards for unit tests and 4 for E2E
- Each shard processes a distinct, non-overlapping subset of test files
- Coverage reports from Vitest shards are merged into one report before the 80%
  gate is evaluated
- Playwright blob reports are merged into one HTML report after all shards
  complete

### Running shards locally

```bash
# Unit test shard (Vitest)
npm run test -- --shard=1/4    # run 1 of 4 shards
npm run test -- --shard=2/4    # run another quarter

# E2E shard (Playwright)
npx playwright test --shard=1/4
```

### Adjusting shard count

The default is 4 shards. Adjust the matrix in `.github/workflows/ci.yml`
(`matrix.shard: [1, 2, 3, 4]`) to match your test suite size. Typical guidance:

- Under 200 unit tests: 2 shards is sufficient
- 200–1000 unit tests: 4 shards
- Over 1000 unit tests or slow tests: 8 shards

---

## What NOT to Test

- Implementation details (component state, internal function calls)
- Third-party library behavior
- Static content that never changes
- Types (TypeScript tests these at compile time)
