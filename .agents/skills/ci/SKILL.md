---
name: ci
description: Mandatory staging first release and security policy.
---

# CI

On GitHub project creation run `python3 -B scripts/ci/protections.py --apply OWNER/REPO` from its clone. Stop if unverified. See docs/start-a-new-project.md.

Branch from staging. Verified PRs into staging only, including fixes. All jobs must run and pass. Reject warnings, skips, deprecations, vulnerabilities and missing proof. Refresh npm and OSV each run. After approval fast-forward main to the current tested staging SHA. Verify main. Deployment needs separate authority. See docs/git-and-ci.md.
