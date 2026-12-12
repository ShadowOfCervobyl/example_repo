---
name: repo-skills
description: Mandatory project governance for every task.
---

# Repo skills

Read affected guides before edits. Align master and task plans, rules and project skills.

- Structure and naming. Follow docs/naming.md and docs/coding-standards.md. Use kebab-case paths, PascalCase component files and adjacent tests. Features own behavior under src/modules. Shared UI, icons, strings and platform adapters belong in their registries. No shared barrels.
- Architecture. Read tech/architecture.md and accepted decisions. Use public module entry points, isolate dependencies and enforce authorization at the trusted boundary. Keep a modular monolith until scaling, isolation or release cadence justifies a service. For major choices copy ADR-000, compare options, document consequences and verification. Supersede explicitly. Keep product decisions separate.
- TDD. Follow docs/testing.md. Specify observable success, failure and boundaries. Reproduce each bug first. One failing behavior, minimal fix, refactor on green. Test public seams, integrations and journeys. Never weaken a test. Keep all four coverage measures at least 80%.
- Design system. Follow design/design-system.md. Use generated tokens, registered icons and accessible components. Pages compose only. Search existing patterns, extend or create the shared primitive, document states and test before use. Verify keyboard, assistive tech, themes and responsive behavior.
- Observability. Follow docs/observability.md. Allowlist bounded signals, units and owners. Keep personal data out. Separate typed object_action product events and gate nonessential analytics on consent.
- Security and delivery. Follow docs/guardrails.md and tech/security.md. Validate inputs, minimize permissions, keep secrets out, branch from staging and use conventional commits. Run the entire suite before completion. Follow the mandatory CI skill.
- Evolution. Review affected rules, decisions, stack, modules, tests, tokens, product and design. Update skills and examples together. Add recurring workflows and retire stale instructions. Follow docs/agent-tools.md.
- Done. Prove all fourteen criteria in docs/definition-of-done.md. Missing evidence means pending.
