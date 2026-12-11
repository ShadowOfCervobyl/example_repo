# Pre-launch checklist

Work through this list in phase 3, before the first production release
(`docs/development-plan.md`). Tick an item only when you have seen the evidence,
not because you expect it to hold. Write the evidence next to the item, or "not
needed" with the reason. Each item names the doc that says how; the numbers and
rules live there, not here.

## Product and legal

- [ ] The readiness items in `product/go-to-market.md` exist: terms of service,
      a privacy policy, the tracking consent prompt, and a support address with
      its owner.
- [ ] With consent given, the events in the metric-to-event map of
      `product/metrics.md` reach the analytics provider; without consent,
      nothing is sent (`docs/analytics.md`).

## Checks and review

- [ ] `npm run verify:full` exits 0 on the release commit, and CI is green on
      `staging` (`docs/git-and-ci.md`).
- [ ] Every critical journey in `product/prd.md` has a smoke spec, and was
      walked by hand on the production build (`docs/development-plan.md`, Phase
      3).
- [ ] The independent review answered the review question in `tech/security.md`
      (Review); each finding is fixed or recorded.

## Security

- [ ] gitleaks finds no secret in the history or the files, and
      `npm audit --audit-level=high` reports no high or critical advisory
      (`tech/security.md`).
- [ ] Every protected endpoint has its two-user access test (`tech/security.md`,
      Access control).
- [ ] Headers, CORS, rate limits and session cookies are set as
      `tech/security.md` says; read the response headers on the staging URL.
- [ ] Payments and webhooks, if the product has them: each case in
      `tech/security.md` (Webhooks and payments) was tested in the provider's
      test mode.

## Data

- [ ] The migrations ran on staging through the project's migration script, with
      no SQL typed by hand (`tech/data-model.md`, Migrations).
- [ ] Each kind of personal data has a retention period and a way for the user
      to delete it (`tech/data-model.md`, Personal data).
- [ ] The production database is backed up, and one restore has been tested.
      Write down how to restore in `infra/README.md`.
- [ ] Production holds no test data, made-up content or placeholder text.

## Performance and search

- [ ] The budgets in `tech/performance.md` hold on the production build, and the
      monitoring tool records field data once the site is live
      (`tech/performance.md`, Measuring).
- [ ] Every public page meets `tech/seo.md` (Every public page), the site setup
      is in place (Site setup), and the checks in its Checking section pass.

## Accessibility and copy

- [ ] The smoke specs with axe pass, and each critical journey was checked by
      hand as `design/accessibility.md` (How it is checked) lists.
- [ ] User-facing copy follows `product/voice-and-tone.md`, and
      `npm run check:ui` passes. Error messages and empty states follow
      `design/ux-guidelines.md` (States, Feedback).

## Infrastructure

- [ ] Production variables are set in the host's secret store and the GitHub
      environment secrets, with production values (`infra/README.md`, Secrets).
- [ ] The monitoring tools in `infra/README.md` (Monitoring) receive errors and
      Web Vitals from production, and alerts reach their owner.
- [ ] The domain serves HTTPS with a valid certificate that renews itself.
- [ ] Whoever releases knows the steps and the rollback in `infra/README.md`
      (Releasing to production) and the runbook in
      `docs/runbooks/incident-response.md`.

## Docs

- [ ] `tech/tech-stack.md`, the module map in `tech/architecture.md` and
      `infra/README.md` describe what runs in production.
- [ ] Each decision made for this release is an ADR in `tech/decisions/` or a
      product decision in `product/decisions/`, and `npm run check:docs` passes.

Record the result in the plan file, or in `docs/memory/progress.md`, and give
the user every open item before the sign-off in phase 4.
