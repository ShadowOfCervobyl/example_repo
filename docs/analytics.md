# Analytics

How product events are named, typed, held back until consent and tied to
metrics. `AGENTS.md` states the rule; `product/metrics.md` holds the
metric-to-event map; the skill `analytics-tracking` walks through adding an
event. Sources for the naming and consent advice:
`docs/research/agentic-repo-practices.md` (Analytics and consent).

## Where events live

`src/lib/analytics` holds five things:

- The event list: `AnalyticsEvents` in `events.ts`, one type that maps each
  event name to the type of its properties.
- The names array: `ANALYTICS_EVENT_NAMES` in `events.ts`, the same names at
  runtime for the name-format test. Its typecheck keeps it equal to the list.
- One function that sends an event. It takes a name from the list and that
  event's properties, so an unknown name or a wrong property fails
  `npm run typecheck`.
- The consent gate (see Consent).
- A provider interface, and a default provider that sends nothing.

Phase 1 picks the real provider (`tech/tech-stack.md`, Chosen in phase 1) and
plugs it into the interface; the calls in the app stay the same. Only the
provider talks to the vendor's code.

## Names

- `object_action`, lowercase snake_case, with the action in the past tense:
  `account_created`, `invoice_sent`, `checkout_completed`. The object is the
  thing acted on; the action is what happened to it.
- Tense is a team choice; this project uses the past tense for every event.
- Names are fixed strings in the event list, never built from parts at runtime.
- One name per thing that happened. Describe the variant in a property
  (`channel: "email"` on `invoice_sent`) instead of a new name
  (`invoice_emailed`).

## Properties

- Property names are snake_case too: `plan_id`, `item_count`.
- Every property is typed in the event list, so an unknown one fails the
  typecheck.
- No personal data: no email address, name, phone number, postal address, IP
  address or text the user typed. Send an internal user id only when the
  provider needs to link events to one user, and only after consent.

## Consent

- Every product event is non-essential and waits for consent. Before the user
  agrees, no analytics script loads, nothing is stored on their device for
  analytics, and no event is sent.
- The gate sits in front of the provider: without consent, the send function
  drops the event.
- The user can withdraw consent as easily as they gave it; after that, nothing
  more is sent.
- The consent prompt and the privacy policy are launch items
  (`product/go-to-market.md`).

EDPB Guidelines 2/2023 allow storing or reading data on a user's device only
with consent, or when it is needed for one of the purposes they list.

## Add an event

1. Start from the metric. Find the metric in `product/metrics.md` that the event
   feeds; an event with no metric is not added.
2. Add a row to the metric-to-event map: metric, event name, the moment it
   fires, and its properties with their types.
3. Add the event and its properties to `AnalyticsEvents`, and its name to
   `ANALYTICS_EVENT_NAMES`, in `src/lib/analytics/events.ts`.
4. Write the tests first, with a fake provider. With consent given, the first
   expects the event once, at the moment the map names, with its typed
   properties. With no consent, the second expects nothing sent. Watch the first
   fail for the right reason; the second passes from the start.
5. Send the event at that moment, from the code that owns it: the module for a
   business event, the component for a UI-only one.
6. Run `npm run verify`.

Renaming or removing an event changes the map, the event list, the names array
and the calls in one commit. Charts built on the old name stop updating, so say
so in the report.

## Checks

- `npm run typecheck`: unknown names and wrong properties.
- The unit tests next to the event list: the name format, the consent gate and
  the typed payloads.
- The event tests of each change: item 8 of the Definition of done
  (`docs/definition-of-done.md`).
- Phase 1 checks the map against the chosen provider and its consent rules
  (`docs/development-plan.md`).
