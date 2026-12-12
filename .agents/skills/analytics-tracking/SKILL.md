---
name: analytics-tracking
description: Add, rename or remove a product analytics event end to end. Start from the metric it feeds in product/metrics.md and add its map row, type it in src/lib/analytics as object_action snake_case in the past tense, test it with and without consent, then send it from the code that owns the moment. Use when asked to track, instrument or measure something, or to add or change an analytics event.
license: MIT
---

# Analytics tracking

Every event feeds a metric, and none is sent before the user consents.
`docs/analytics.md` states the rules for names, properties and consent, and its
section Add an event gives the steps. This skill follows those steps through the
files of this repository.

## The files

| What                                                                 | Where                                                  |
| -------------------------------------------------------------------- | ------------------------------------------------------ |
| The metric-to-event map                                              | `product/metrics.md`                                   |
| `AnalyticsEvents`: each event name and the type of its properties    | `src/lib/analytics/events.ts`                          |
| `ANALYTICS_EVENT_NAMES`: the same names at runtime                   | `src/lib/analytics/events.ts`                          |
| The name-format test, and a type test that keeps the two lists equal | `src/lib/analytics/events.test.ts`                     |
| `createAnalytics`: `track` behind a consent gate, and `setConsent`   | `src/lib/analytics/analytics.ts`                       |
| An event in use: `feedback_sent`                                     | `src/modules/feedback/FeedbackPrompt.tsx` and its test |

## Add an event

1. **Metric.** Find the metric the event feeds in `product/metrics.md`. No
   metric, no event: ask the user whether a metric is missing (a product
   decision, recorded in `product/decisions/`) or the event is not needed.
2. **Map row.** Add the row: the metric, the event name, the moment it fires,
   and the properties with their types. The name is `object_action` in
   snake_case with the action in the past tense, such as `invoice_sent`; a
   variant is a property, not a new name. No personal data goes in a property
   (`docs/analytics.md`, Names and Properties).
3. **Event list.** Add the event and its properties to `AnalyticsEvents`, and
   its name to `ANALYTICS_EVENT_NAMES`, in `src/lib/analytics/events.ts`. If the
   two lists differ, the type test in `events.test.ts` fails
   `npm run typecheck`; a name that is not `object_action` fails its format test
   in `npm run test`.
4. **Test first.** In the test next to the code that will send the event, build
   the analytics with a fake provider. With consent given, act as the user and
   expect the event once, with its properties. Without consent, expect nothing
   sent. Watch the first test fail for the right reason; the second passes from
   the start and guards the consent gate.
5. **Send.** Call `track` at the moment the map names, from the code that owns
   that moment: the module for a business event, the component for a UI-only
   one. Take the `Analytics` instance as a prop or a parameter that defaults to
   `BROWSER_ANALYTICS`, so tests can pass their own, as `FeedbackPrompt` does.
   On the server, call `createAnalytics` once per request and set that user's
   consent on it.
6. **Verify.** Run `npm run verify`, then commit the map row, the event list,
   the test and the call together.

```ts
// src/lib/analytics/events.ts
export interface AnalyticsEvents {
  feedback_sent: { is_helpful: boolean };
  invoice_sent: { channel: "email" | "link"; item_count: number };
}

export const ANALYTICS_EVENT_NAMES = [
  "feedback_sent",
  "invoice_sent",
] as const satisfies readonly AnalyticsEventName[];
```

```ts
// The test next to the code that sends invoice_sent
it("sends invoice_sent once after consent", () => {
  const send = vi.fn<AnalyticsProvider["send"]>();
  const analytics = createAnalytics({ send });
  analytics.setConsent(true);

  sendInvoice(buildInvoice({ itemCount: 3 }), { channel: "email", analytics });

  expect(send).toHaveBeenCalledOnce();
  expect(send).toHaveBeenCalledWith("invoice_sent", {
    channel: "email",
    item_count: 3,
  });
});
```

## Rename or remove an event

Change the map row, the event list and every call in one commit. Charts built on
the old name stop updating, so say so in the report. `feedback_sent` belongs to
the demo page: remove it and its map row when the demo goes.

## Consent and providers

- `track` drops every event until `setConsent(true)`, and again after a
  withdrawal. Never call a provider directly.
- `SILENT_PROVIDER` sends nothing until phase 1 picks a vendor and plugs it in
  behind `AnalyticsProvider`; only the provider calls the vendor's code. The
  vendor's package is a new dependency and needs the user's yes first
  (`docs/guardrails.md`).
- The consent prompt and the privacy policy are launch items
  (`product/go-to-market.md`).

## Done when

- The metric exists and the map has the event's row.
- The event and its typed properties are in `AnalyticsEvents`, its name is in
  `ANALYTICS_EVENT_NAMES`, and the name passes the format test.
- One test shows the event sent once with its properties after consent; another
  shows nothing sent without consent.
- No property holds personal data.
- `npm run verify` passes. The event tests are the evidence for item 8 of
  `docs/definition-of-done.md`.
