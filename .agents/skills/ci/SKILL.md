---
name: ci
description: Mandatory staging first release and security policy.
---

# CI

Plan and stage a bump per commit. 0.x private tests, alpha, beta or closed MVP. 1.0.0 first public production, then public. See docs/git-and-ci.md.

New GitHub clone: run `python3 -B scripts/ci/protections.py --apply OWNER/REPO`. Stop unless verified. See docs/start-a-new-project.md.

One local feature per prompt. Follow docs/agent-gates.md. Flag pending ARTEX evidence at entry per docs/assessment.md. Require all jobs and fresh npm and OSV checks. Block skips, warnings, deprecations, vulnerabilities or missing proof. With approval fast-forward main to tested staging. Verify main. Deployment needs consent.
