import { describe, expect, it, vi } from "vitest";

import { BROWSER_ANALYTICS, SILENT_PROVIDER, createAnalytics } from "./analytics";
import type { AnalyticsProvider } from "./analytics";

function buildFakeProvider() {
  const send = vi.fn<AnalyticsProvider["send"]>();
  return { provider: { send }, send };
}

describe("createAnalytics", () => {
  it("drops events until the user gives consent", () => {
    const { provider, send } = buildFakeProvider();
    const analytics = createAnalytics(provider);

    analytics.track("feedback_sent", { is_helpful: true });

    expect(send).not.toHaveBeenCalled();
  });

  it("sends an event once with its properties after consent", () => {
    const { provider, send } = buildFakeProvider();
    const analytics = createAnalytics(provider);
    analytics.setConsent(true);

    analytics.track("feedback_sent", { is_helpful: false });

    expect(send).toHaveBeenCalledOnce();
    expect(send).toHaveBeenCalledWith("feedback_sent", { is_helpful: false });
  });

  it("stops sending once the user withdraws consent", () => {
    const { provider, send } = buildFakeProvider();
    const analytics = createAnalytics(provider);
    analytics.setConsent(true);
    analytics.track("feedback_sent", { is_helpful: true });

    analytics.setConsent(false);
    analytics.track("feedback_sent", { is_helpful: true });

    expect(send).toHaveBeenCalledOnce();
  });

  it("accepts only names and properties from the event list", () => {
    const { provider, send } = buildFakeProvider();
    const analytics = createAnalytics(provider);
    analytics.setConsent(true);

    // @ts-expect-error: an unknown event name fails the typecheck.
    analytics.track("page_viewed", {});
    // @ts-expect-error: is_helpful is a boolean, not a string.
    analytics.track("feedback_sent", { is_helpful: "yes" });
    // @ts-expect-error: every property of the event is required.
    analytics.track("feedback_sent", {});
    // @ts-expect-error: a property outside the event list fails the typecheck.
    analytics.track("feedback_sent", { is_helpful: true, page_path: "/" });

    expect(send).toHaveBeenCalledTimes(4);
  });
});

describe("SILENT_PROVIDER", () => {
  it("accepts every event and sends it nowhere", () => {
    expect(() => {
      SILENT_PROVIDER.send("feedback_sent", { is_helpful: true });
    }).not.toThrow();
  });
});

describe("BROWSER_ANALYTICS", () => {
  it("starts without consent and with the silent provider", () => {
    const send = vi.spyOn(SILENT_PROVIDER, "send");

    BROWSER_ANALYTICS.track("feedback_sent", { is_helpful: true });

    expect(send).not.toHaveBeenCalled();
    send.mockRestore();
  });
});
