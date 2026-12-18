---
name: diagnosing-bugs
description: Trace failures and performance regressions.
---

# Diagnosing Bugs

Redact sensitive inputs. Reproduce the smallest observable failure, measure a baseline, isolate the cause and falsify competing explanations. Check retries and concurrent effects at the boundary. Keep a failing regression test, fix the cause, rerun and check adjacent paths. Report unverified causes.

Before implementation, review or detailed advice, read [guide.md](guide.md) in full.

For intermittent failures measure frequency before and after the change under identical conditions. Keep sensitive traces local.
