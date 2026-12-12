import { it, expect } from "vitest";
import { operationSignal } from "./signals";
it("emits bounded fields only", () => {
  const signal = operationSignal({ operation: "startup", outcome: "ok", durationMs: 42 });
  expect(signal).toEqual({
    name: "app.operation.duration",
    unit: "s",
    value: 0.042,
    attributes: { "app.operation": "startup", "app.outcome": "ok" },
  });
});
it.each([
  { email: "private" },
  { operation: "/users/1" },
  { outcome: "custom" },
  { durationMs: -1 },
  { durationMs: Infinity },
])("rejects invalid input %o", (bad) => {
  expect(() =>
    operationSignal({ operation: "startup", outcome: "ok", durationMs: 1, ...bad }),
  ).toThrow();
});
