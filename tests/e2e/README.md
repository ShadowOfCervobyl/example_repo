# E2E Tests — Playwright

End-to-end tests simulate real user journeys across the full application stack.

## Conventions

- **File naming:** `feature-name.spec.ts`
- **Page Objects:** Create reusable page objects in `tests/e2e/pages/`
- **Test data:** Use factories in `tests/e2e/fixtures/`
- **Selectors:** Always prefer `data-testid` attributes over CSS selectors

## Running

```bash
npm run test:e2e          # All E2E tests (headless)
npm run test:e2e:ui       # Playwright UI mode (visual debugging)
npx playwright test --grep="onboarding"  # Filter by name
```

## Structure

```
tests/e2e/
  pages/         ← Page Object Models
  fixtures/      ← Test data factories
  *.spec.ts      ← Test files
```

**See `tests/README.md` for full philosophy and tooling guide.**
