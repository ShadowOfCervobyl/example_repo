# Production Environment

**URL:** `https://yourapp.com` **Branch:** `main` **Deploy:** Automatic on merge
to `main` via Vercel

---

## ⚠️ Production Access Policy

> Changes to production environment variables, database, or infrastructure
> require **@team-lead approval**. Never hotfix directly to `main` — use a
> `fix/` branch and PR.

---

## Database

- Neon PostgreSQL — production tier
- pgBouncer connection pooling enabled (required for serverless)
- Daily automated backups — 30 day retention
- Schema migrations: run via CI `cd-production.yml` workflow on merge to `main`

## Deployment Checklist (before merging to main)

- [ ] All CI checks pass on the PR
- [ ] Tested on staging environment
- [ ] Design reviewed and approved (if UI change)
- [ ] No breaking API changes without versioning
- [ ] Database migration tested on staging first
- [ ] Sentry error monitoring checked — no unresolved P0/P1 errors

## Environment Variables

Set in **Vercel Dashboard → Project Settings → Environment Variables →
Production**.

Production keys are rotated quarterly. After rotation:

1. Update Vercel dashboard
2. Redeploy (Vercel → Deployments → Redeploy)
3. Verify health check passes

## Monitoring

- **Errors:** Sentry at `https://sentry.io/[org]/[project]`
- **Performance:** Vercel Analytics dashboard
- **Uptime:** [your uptime monitoring URL]
- **Status page:** `https://status.yourapp.com`

## Rollback

```bash
# Via Vercel CLI
vercel rollback [deployment-url]

# Or via Vercel Dashboard → Deployments → Promote previous deployment
```
