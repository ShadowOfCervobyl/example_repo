import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { createAnalytics } from "@/lib/analytics/analytics";
import type { AnalyticsProvider } from "@/lib/analytics/analytics";

import { FeedbackPrompt } from "./FeedbackPrompt";

afterEach(cleanup);

const COPY = {
  question: "Was this page useful?",
  positiveLabel: "Give a thumbs up",
  negativeLabel: "Give a thumbs down",
  thanks: "Thanks for your feedback.",
};

function renderPrompt({ hasConsent }: { hasConsent: boolean }) {
  const send = vi.fn<AnalyticsProvider["send"]>();
  const analytics = createAnalytics({ send });
  analytics.setConsent(hasConsent);
  render(<FeedbackPrompt copy={COPY} analytics={analytics} />);
  return { send };
}

describe("FeedbackPrompt", () => {
  it("asks the question in a labelled region with an empty status", () => {
    renderPrompt({ hasConsent: true });

    expect(screen.getByRole("region", { name: COPY.question })).toBeDefined();
    expect(screen.getByRole("status").textContent).toBe("");
  });

  it("sends feedback_sent once with the answer when the user consented", () => {
    const { send } = renderPrompt({ hasConsent: true });

    fireEvent.click(screen.getByRole("button", { name: COPY.negativeLabel }));

    expect(send).toHaveBeenCalledOnce();
    expect(send).toHaveBeenCalledWith("feedback_sent", { is_helpful: false });
  });

  it("sends nothing without consent but still thanks the user", () => {
    const { send } = renderPrompt({ hasConsent: false });

    fireEvent.click(screen.getByRole("button", { name: COPY.positiveLabel }));

    expect(send).not.toHaveBeenCalled();
    expect(screen.getByRole("status").textContent).toBe(COPY.thanks);
  });

  it("marks the chosen answer as pressed", () => {
    renderPrompt({ hasConsent: true });

    fireEvent.click(screen.getByRole("button", { name: COPY.positiveLabel }));

    expect(screen.getByRole("button", { name: COPY.positiveLabel, pressed: true })).toBeDefined();
    expect(screen.getByRole("button", { name: COPY.negativeLabel, pressed: false })).toBeDefined();
  });
});
