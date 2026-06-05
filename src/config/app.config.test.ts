import { describe, expect, it } from "vitest";

import { LIMITS, ROUTES } from "@/config/app.config";

describe("app.config", () => {
  it("exposes stable route constants", () => {
    expect(ROUTES.home).toBe("/");
    expect(ROUTES.dashboard).toBe("/dashboard");
  });

  it("defines pagination limits", () => {
    expect(LIMITS.defaultPageSize).toBeLessThanOrEqual(LIMITS.maxPageSize);
    expect(LIMITS.maxUploadSize).toBeGreaterThan(0);
  });
});
