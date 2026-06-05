# Integration Tests

Tests that validate the interaction between multiple components — typically:

- API route handlers with a real (test) database
- Authentication flows
- Data transformation pipelines end-to-end

**Setup:** Uses a separate test database. See `infra/environments/local.md` for
DB setup.

**Naming:** `feature.integration.test.ts`
