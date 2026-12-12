# Observability

Start with the user journey and its failure mode. Name the owner, permitted
fields, units, retention, sampling, useful breakdowns, success objective, alert
condition and response before collecting anything. Default to an in-memory sink
with no exporter. No vendor or production credentials are required.

## Signal contract

- Reuse OpenTelemetry semantic conventions. Use lowercase dot-separated custom
  namespaces and snake_case inside a segment. Keep units in metadata. Use route
  templates, never literal URLs. Use trace and span identifiers only for log
  correlation.
- For each critical operation measure attempts, outcome, duration distributions
  and dependency failures. Measure saturation for bounded resources. For native
  releases watch cold start, crash-free sessions and stalls. Use structured logs
  for actionable failures. Sample traces deliberately. Avoid repeated logs per
  retry.
- `src/lib/observability/signals.ts` defines the local example histogram sample
  `app.operation.duration` in seconds. Operations are startup or sync. Outcomes
  are ok, error or timeout. Reject extra fields, unknown categories and invalid
  numbers before export. The fixture retains nothing and emits no network
  traffic.
- Keep product events in `docs/analytics.md`. A consent-gated signup event
  measures adoption. A failed operation measures reliability. Never infer one
  from the other.

## Prohibited data

Reject raw paths, query strings, account and device identifiers, names, email,
cookies, credentials, payloads, user content, prompts, model output and
arbitrary error text. Avoid high-cardinality labels. Validate at the source and
redact again before export. Test rejection with synthetic data. Never print
rejected values.

## Before launch

For each shipped service define healthy ranges from measured baselines. Track
success ratio over eligible attempts and tail latency by operation. Page only on
sustained user impact with a minimum sample and a named responder. Link the
dashboard, rollback steps and `docs/runbooks/incident-response.md`. Exercise a
simulated failure and recovery. Verify duplicate suppression, retention expiry
and an unavailable collector. Telemetry failure must not block the user journey.
Revisit noisy alerts after each incident.
