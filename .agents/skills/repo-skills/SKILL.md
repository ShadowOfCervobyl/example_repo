---
name: repo-skills
description: Mandatory project governance for every task.
---

# Repo skills

Apply every rule. Open the corresponding guide before changing that area. Keep the master plan, task plan, rules and project skills consistent.

- Structure and naming. Follow docs/naming.md and docs/coding-standards.md. Use kebab-case paths, PascalCase component files and adjacent tests. Features own behavior under src/modules. Shared UI, icons, strings and platform adapters belong in their registries. No shared barrels.
- Architecture. Read tech/architecture.md and accepted decisions. Use public module entry points, isolate dependencies and enforce authorization at the trusted boundary. Keep a modular monolith until scaling, isolation or release cadence justifies a service. For a consequential choice copy ADR-000, compare options, record consequences and a check. Supersede explicitly. Keep product decisions separate.
- TDD. Follow docs/testing.md. Specify observable success, failure and boundaries. Reproduce each bug first. One failing behavior, minimal fix, refactor on green. Test public seams, integrations and journeys. Never weaken a test. Keep all four coverage measures at least 80%.
- Design system. Follow design/design-system.md. Use generated tokens, registered icons and accessible components. Pages compose only. Search existing patterns, extend or create the shared primitive, document states and test before use. Verify keyboard, assistive tech, themes and responsive behavior.
- Observability. Follow docs/observability.md. Allowlist bounded signals, units and owners. Keep personal data out. Separate typed object_action product events and gate nonessential analytics on consent.
- Security and delivery. Follow docs/guardrails.md and tech/security.md. Validate inputs, minimize permissions, keep secrets out, branch from staging and use conventional commits. Run the entire suite before completion. Follow the mandatory CI skill.
- Evolution. At each change inspect affected rules, decisions, stack, module map, tests, tokens, product and design. Update project skills and their examples in the same diff. Add a scoped skill for a new recurring workflow. Check for stale guidance and retire obsolete instructions. Follow docs/agent-tools.md.
- Done. All fourteen criteria apply to a change. Show proof for scope, rules, tests, worked example, docs, review, cleanup, local commit and prompt initiator acceptance. Mark any missing gate pending.
