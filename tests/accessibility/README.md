# Accessibility Tests

Automated accessibility tests using **axe-core** run as part of the test suite.

## Tooling

- `@axe-core/react` — component-level accessibility checks
- `@axe-core/playwright` — page-level E2E accessibility validation
- `jest-axe` / `vitest-axe` — assertion helpers

## Running

```bash
npm run test:a11y     # All accessibility tests
```

## Structure

```
tests/accessibility/
  *.a11y.test.tsx      ← Component accessibility tests
  *.a11y.spec.ts       ← Playwright page-level a11y tests
```

## Test Pattern

```tsx
import { axe, toHaveNoViolations } from "jest-axe";
expect.extend(toHaveNoViolations);

it("has no accessibility violations", async () => {
  const { container } = render(<ComponentName />);
  expect(await axe(container)).toHaveNoViolations();
});
```

## WCAG Target: 2.2 Level AA

See `design/accessibility.md` for the full checklist and manual testing
protocol.
