# Incident Response Runbook (Stub)

> **Layer C — Adopter ops.** Customize contacts and URLs in phase 1, when the
> monitoring tools are chosen. Generic procedure any project can fork.

---

## 1. Triage

1. Check error tracking ([Sentry] or equivalent) for spike and affected release.
2. Check deployment status (Vercel / your host).
3. Classify: **P0** user data exposure or auth bypass · **P1** major outage ·
   **P2** degraded · **P3** minor.

---

## 2. Contain

- **Secrets leaked:** rotate via host env UI immediately; invalidate sessions if
  auth keys affected ([tech/security.md](../../tech/security.md) § Secrets in
  code and history).
- **Bad deploy:** roll back to last known good deployment.
- **Data issue:** stop writes if integrity is uncertain; notify owner.

---

## 3. Communicate

- Internal: [Slack channel / on-call — configure]
- External: status page / support template — only after human approval

---

## 4. Resolve and document

1. Fix forward or revert with tests.
2. Run `npm run ci:pr` before hotfix merge to `staging`.
3. Document in `docs/memory/gotchas.md` or an ADR: what happened, scope, fix,
   prevention.

---

## Related

- [tech/security.md](../../tech/security.md)
- [pre-launch-checklist.md](../pre-launch-checklist.md)
- [infra/README.md](../../infra/README.md) § Monitoring
