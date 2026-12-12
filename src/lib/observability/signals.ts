interface Sample {
  operation: string;
  outcome: string;
  durationMs: number;
}

const allowed = new Set(["operation", "outcome", "durationMs"]);

/** Reject unexpected fields before they can reach any exporter. */
export function operationSignal(sample: Sample) {
  const { operation, outcome, durationMs } = sample;
  if (
    Object.keys(sample).some((key) => !allowed.has(key)) ||
    !["startup", "sync"].includes(operation) ||
    !["ok", "error", "timeout"].includes(outcome) ||
    !Number.isFinite(durationMs) ||
    durationMs < 0
  ) {
    throw new TypeError("Invalid operation sample");
  }
  return {
    name: "app.operation.duration",
    unit: "s",
    value: durationMs / 1000,
    attributes: { "app.operation": operation, "app.outcome": outcome },
  } as const;
}
