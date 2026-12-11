# UX guidelines

How to decide what a screen does and how it behaves, before deciding how it
looks. The steps that use these rules: [design-workflow.md](design-workflow.md).
The look: [design-system.md](design-system.md). Copy rules live in
`product/voice-and-tone.md`; this file sets none.

## Start from the persona

- Every screen serves a persona from `product/personas.md` and one of their jobs
  to be done. Name both in the flow file.
- Design for the persona's devices and access: phone first if they work on
  phones, and the assistive technology they use.
- When personas want different things, the primary persona wins. Requests that
  only the anti-persona makes do not shape the screen.
- Use the product's own terms (`docs/glossary.md`) in labels, the same word for
  the same thing on every screen.

## Research first

Before designing a screen the product has not had before:

- Study how three products handle the same job: the alternatives in
  `product/competitive-analysis.md` and the references in `product/brand.md`.
  Note the layout, the steps, the words and the states, and what their reviews
  praise or complain about.
- Keep the conventions users already know, such as where search sits or how a
  cart works. Differ only where it serves the persona's job, and write down why.
- Check the platform conventions below for each platform the product targets.
- Put the findings, with links, in the flow file.

## Flows

Each critical journey in `product/prd.md` gets a flow file in
`design/ux-flows/`, named after the journey (`sign-up.md`), and a Playwright
smoke spec with axe in `tests/e2e/` that walks the same steps. A flow file
holds:

- The persona and job, the entry point and the outcome.
- The steps, as a list or a diagram, with each screen and its route.
- The states of each screen (below) and the copy they need.
- The event that marks success (`product/metrics.md`).
- Research notes and links to design files, if any.

Update the flow file in the change that changes the journey.

## States

Design and write every state before the screen is built. A screen that loads or
changes data has all that apply:

| State     | What the user sees                                                                |
| --------- | --------------------------------------------------------------------------------- |
| Empty     | why it is empty and the one action that fills it; for no results, how to widen it |
| Loading   | a skeleton in the content's shape; progress and a cancel option for long waits    |
| Error     | what happened and what to do, next to where it happened, with the input kept      |
| Success   | a confirmation in place, then the next step                                       |
| Partial   | what loaded, and which part failed, with a retry                                  |
| Offline   | if the PRD needs offline use, what still works and when it syncs; else a message  |
| No access | why, and how to get access; what the user can never use stays hidden              |

## Feedback

- Every press shows a response at once (the pressed state); anything slower than
  about a second shows progress.
- Prefer undo to a confirmation dialog for actions that can be reversed. Confirm
  an action that cannot be undone, naming the object it affects.
- Never lose what the user typed: keep it after an error, after going back and,
  for long forms, after a reload (a saved draft).

## Forms

- Ask only for what the job needs now; ask for the rest when it is needed.
- One column, a label above each field, optional fields marked as optional.
- Validate when the user leaves a field or submits, not on every keystroke.
- Use the input type and `autocomplete` value that fit the data, so phones show
  the right keyboard and browsers can fill it in.
- One primary action per screen, after the fields, named for what it does.
- Markup and error handling: [accessibility.md](accessibility.md#forms).

## Navigation

- The user always knows where they are (page title, current navigation item) and
  how to go back.
- The URL holds what a user would share or return to: filters, tabs, page, the
  open item. The back button undoes navigation, never data.
- A link navigates and a button acts
  ([accessibility.md](accessibility.md#structure)).

## Platform conventions

Web:

- Back, forward, reload, open in a new tab, bookmarks and text selection all
  work; navigation uses real links.
- Layouts work from 320 px to wide screens; content moves, it does not vanish.
- Nothing depends on hover; touch and keyboard reach everything.
- Text inputs use `--text-base` or larger, or iOS Safari zooms in on focus.
- The user's settings win: zoom, reduced motion, forced colours, and the colour
  scheme where a dark theme ships.

iOS (Apple Human Interface Guidelines):

- A tab bar at the bottom for three to five top-level sections; a navigation bar
  with a back button; a swipe from the left edge goes back.
- Targets at least 44 by 44 pt; content inside the safe areas; text follows
  Dynamic Type.
- System controls for sharing and for picking dates and times; a sheet for a
  short, self-contained task.

Android (Material Design):

- A navigation bar for three to five top-level destinations, or a rail or drawer
  on large screens; a top app bar. System back always goes back one step.
- Targets at least 48 by 48 dp; edge-to-edge layout with insets; text follows
  the font size setting.
- A snackbar for brief feedback, with at most one action; system pickers for
  dates and times.

## Resources

- [Apple Human Interface Guidelines](https://developer.apple.com/design/human-interface-guidelines/)
- [Material Design 3](https://m3.material.io/)
- [Nielsen Norman Group: response times](https://www.nngroup.com/articles/response-times-3-important-limits/)
