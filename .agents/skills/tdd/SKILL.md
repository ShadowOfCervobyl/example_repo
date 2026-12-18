---
name: tdd
description: Test behavior first for fixes and features.
---

# Test-Driven Development

Specify the public outcome, including errors and boundaries. Reproduce each defect with one failing test and verify why it fails. Make the smallest change, rerun, then refactor on green. Prefer real collaborators. Mock external seams only. Check both attempts and durable effects on retry, using idempotency where appropriate. Preserve assertions.

Before implementation, review or detailed advice, read [guide.md](guide.md) in full.

Test each seam through its caller. Make the test fail when the behavior is removed.
