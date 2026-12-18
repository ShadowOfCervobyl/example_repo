---
name: ci
description: Mandatory staging first release and security policy.
---

# CI

Plan and stage a bump per commit. 0.x private tests, alpha, beta or closed MVP. 1.0.0 first public production, then public. See docs/git-and-ci.md.

New GitHub clone: run `python3 -B scripts/ci/protections.py --apply OWNER/REPO`. Stop unless verified. See docs/start-a-new-project.md.

One local feature per prompt. See docs/agent-gates.md for promotion and cleanup. Require current ARTEX evidence per docs/assessment.md, all jobs, fresh npm and OSV, no skips, warnings, deprecations, vulnerabilities or missing proof. After approval fast-forward main to tested staging tip. Verify main. Deployment needs authority.
