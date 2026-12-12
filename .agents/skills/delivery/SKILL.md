---
name: delivery
description: Operate CI, infrastructure, releases and reliability.
---

# Delivery

Map the build, trust boundaries, artifacts, deployment stages and rollback owner. Pin tools and actions. Use minimal permissions, isolated builds and scoped credentials. Keep secrets out of images, caches and logs. Test from a clean install. Build once and promote the same artifact.

For containers separate build and runtime stages, run unprivileged, bound resources and distinguish readiness from liveness. Exercise graceful shutdown and dependency failure. Before rollout establish success and abort thresholds from docs/observability.md. Rehearse rollback and check schema compatibility. Start small and compare error rate, saturation and tail latency against baseline.

On failure preserve a sanitized timeline, mitigate impact first, isolate the regression, test the repair and assign follow-up ownership. Document the command, expected result and recovery path. Deployment remains separately authorized.
