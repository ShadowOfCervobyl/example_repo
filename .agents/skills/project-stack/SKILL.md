---
name: project-stack
description: Use the selected runtimes, commands and integration conventions.
---

# Project stack

Check tech/tech-stack.md, package.json, the runtime pin and ADR-001 before editing. The starter uses Node 24, npm 11, Next App Router, React, TypeScript, Vitest and Playwright. Keep server code at the data boundary. Introduce client state at the smallest interactive leaf. Never send server secrets to client components.

When selecting a platform use the platforms skill. Replace this guide with the selected versions, target list, dependency manager, build and test commands, configuration names and release checks. Update CI and remove obsolete starter assumptions together.

Apple samples compile with Xcode and no web dependencies. Run `python3 -B scripts/platforms/apple.py verify` for macOS and iOS. Use `scripts/ci/policy.py` for staging evidence. Check ADR-003 before changing the runtime or pipeline.

Choose the target profile before scaffolding. See docs/platforms.md for the one-time exporter and its isolated checks.
