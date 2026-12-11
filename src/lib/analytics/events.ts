/**
 * The event list: each analytics event name and the type of its properties (docs/analytics.md).
 * Every event feeds a metric in the metric-to-event map of product/metrics.md.
 */
export interface AnalyticsEvents {
  /** Demo event of the home page; delete it with the demo. */
  feedback_sent: { is_helpful: boolean };
}

export type AnalyticsEventName = keyof AnalyticsEvents;

/** The names at runtime, for the name-format test; its typecheck keeps them equal to the list. */
export const ANALYTICS_EVENT_NAMES = [
  "feedback_sent",
] as const satisfies readonly AnalyticsEventName[];
