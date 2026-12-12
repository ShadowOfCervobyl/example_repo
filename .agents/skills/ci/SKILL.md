---
name: ci
description: Mandatory staging first release and security policy.
---

# CI

Branch from staging. Never develop on main or promote a feature directly. Verify the final tree, then land on staging with authorization. Require every job to run and pass with no warnings, skipped tests, deprecated packages or known vulnerabilities. Refresh npm and OSV data on every run. Fail closed on missing evidence. Fix forward through staging. After approval promote only the current tested staging SHA by fast-forward, verify main and keep deployment separate. See docs/git-and-ci.md.
