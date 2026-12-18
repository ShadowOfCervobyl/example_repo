---
name: security-review
description: Run a read-only defensive release review and Semgrep gate.
---

# security-review

Given a frozen change and threat assumptions, use assurance to map data, permission boundaries and expected denials. Verify existing authorization tests and invoke npm run security. Follow docs/assessment.md at entry and before delivery. Ask the initiator about scope, trust boundaries, exposure, authentication, APIs and sensitive data. Flag missing evidence immediately. Reassess after any scope or exposure change. Require independent ARTEX closure for the exact tree when applicable. Otherwise require a matching human decision for this project and scope. No automatic renewal or inherited template approval. Keep reports private. Check every finding, missing scan, stale dependency, untrusted skill instruction and unresolved rights issue. Stop and report affected path, consequence and owner. Have the implementer fix each issue, rerun checks and attach clean results. Never suppress findings, change policy, target live systems or accept a waiver. Use fresh independent-review for closure.
