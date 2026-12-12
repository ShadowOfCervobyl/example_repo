# ADR-003: staging-first delivery and current dependencies

Status: accepted. Date: 2026-12-12. Decided by: template owner. Supersedes the
runtime pin in ADR-001.

## Context

The earlier lint and DOM test dependencies included retired versions. The
current accessibility checker requires Node 24. Every production change needs
staging evidence for the same commit.

## Decision

Use Node 24, npm 11, ESLint 10, the HTML Academy JSX accessibility fork, React
Hooks, the Next plugin and jsdom 31. Preserve the existing accessibility rules.
Use the complete CI workflow on staging and promote its exact commit by
fast-forward. Check all dependency severities, deprecations, logs and
annotations.

## Options considered

An unsupported peer override would leave dependency conflicts. A promotion merge
commit would create a different revision. Both violate the release criteria.

## Consequences

Refresh build caches on toolchain changes. Recheck upstream accessibility plugin
support at each major update. Advisory outages block promotion. Keep the last
known good release available while fixing forward.

## Verification and evolution

Run the policy fixtures, dependency checks and full suite. Require the staging
verification job on main. Update project-stack and ci whenever commands or
release rules change.
