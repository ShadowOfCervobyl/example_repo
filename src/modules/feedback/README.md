# feedback

Demo module of the home page: asks whether the page was useful and sends the
answer as an analytics event. Delete it, with its rows in `tech/architecture.md`
and `product/metrics.md`, when the demo page goes.

## Public API

`index.ts` exports one thing, imported as `@/modules/feedback`:

- `FeedbackPrompt`: a client component. Props: `copy` (the question, the two
  button labels and the thanks message, from `STRINGS.feedback` in
  `src/content/strings.ts`), an optional `analytics` instance (tests pass their
  own), and the native props of its root `section`.

## Data it owns

None. The answer is kept in component state only.

## Events it fires

- `feedback_sent` with `is_helpful: boolean`, when the user presses either
  button. It goes through the consent gate in `src/lib/analytics`, so nothing is
  sent before the user consents.

## Modules it uses

None. It uses the shared `Button`, `Icon` and `src/lib/analytics`.
