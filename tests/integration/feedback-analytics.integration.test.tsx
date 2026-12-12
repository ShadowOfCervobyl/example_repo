import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { STRINGS } from "@/content/strings";
import { createAnalytics } from "@/lib/analytics/analytics";
import type { AnalyticsProvider } from "@/lib/analytics/analytics";
import { FeedbackPrompt } from "@/modules/feedback";

afterEach(cleanup);

/**
 * Renders the feedback module the way the home page does, with the copy from strings.ts and an
 * analytics instance whose provider records every event that gets past the consent gate.
 */
function renderFeedbackPrompt() {
  const sent: Parameters<AnalyticsProvider["send"]>[] = [];
  const analytics = createAnalytics({
    send(name, properties) {
      sent.push([name, properties]);
    },
  });
  render(<FeedbackPrompt copy={STRINGS.feedback} analytics={analytics} />);

  function answer(label: string) {
    fireEvent.click(screen.getByRole("button", { name: label }));
  }

  return { analytics, sent, answer };
}

describe("feedback module with the app copy and analytics", () => {
  it("sends feedback_sent only while the user consents", () => {
    const { analytics, sent, answer } = renderFeedbackPrompt();

    answer(STRINGS.feedback.positiveLabel);
    analytics.setConsent(true);
    answer(STRINGS.feedback.negativeLabel);
    analytics.setConsent(false);
    answer(STRINGS.feedback.positiveLabel);

    expect(sent).toEqual([["feedback_sent", { is_helpful: false }]]);
  });

  it("thanks the user with the message from strings.ts", () => {
    const { answer } = renderFeedbackPrompt();

    answer(STRINGS.feedback.positiveLabel);

    expect(screen.getByRole("status").textContent).toBe(STRINGS.feedback.thanks);
  });
});
