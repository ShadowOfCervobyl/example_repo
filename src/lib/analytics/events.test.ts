import { describe, expect, expectTypeOf, it } from "vitest";

import { ANALYTICS_EVENT_NAMES } from "./events";
import type { AnalyticsEventName } from "./events";

const OBJECT_ACTION = /^[a-z][a-z0-9]*(?:_[a-z0-9]+)+$/;

describe("ANALYTICS_EVENT_NAMES", () => {
  it("lists every event of the event list and nothing else", () => {
    expectTypeOf<(typeof ANALYTICS_EVENT_NAMES)[number]>().toEqualTypeOf<AnalyticsEventName>();
    expect(new Set(ANALYTICS_EVENT_NAMES).size).toBe(ANALYTICS_EVENT_NAMES.length);
  });

  it.each(ANALYTICS_EVENT_NAMES)("names %s as object_action in snake_case", (name) => {
    expect(name).toMatch(OBJECT_ACTION);
  });
});
