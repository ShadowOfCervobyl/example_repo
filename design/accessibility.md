# Accessibility

Every screen meets WCAG 2.2 level AA, on every surface. This file holds the
rules and how they are checked; definition-of-done item 8 asks for the evidence.
Token roles: [design-system.md](design-system.md). Component contract:
[components.md](components.md).

WCAG 2.2 (a W3C Recommendation since 2023-10-05) adds four AA criteria to 2.1:
focus not obscured (2.4.11), dragging movements (2.5.7), target size (2.5.8) and
accessible authentication (3.3.8). Each has a rule below.

## How it is checked

- Lint: `npm run lint` runs the jsx-a11y rules (alt text, valid anchors, ARIA
  props and roles, focusable interactive elements, no autofocus).
- axe: each critical journey in `product/prd.md` has a Playwright smoke spec in
  `tests/e2e/`, tagged `@smoke`. After each step that changes the page, it calls
  `expectNoAxeViolations` from `tests/e2e/axe.ts`, which runs
  `@axe-core/playwright` with the tags wcag2a, wcag2aa, wcag21a, wcag21aa and
  wcag22aa and expects zero violations. `npm run test:e2e:smoke` runs the smoke
  specs; `npm run verify:full` runs them with the rest of e2e, and CI runs them
  (`docs/git-and-ci.md`, CI).
- By hand: axe finds about half of all issues (Deque puts it at 57% on average),
  so check every UI change with the keyboard only, with a screen reader
  (VoiceOver on macOS and iOS, NVDA on Windows, TalkBack on Android), at 200%
  zoom and 320 px width, with reduced motion on and in forced-colours mode.

## Contrast

- Text: at least 4.5:1; large text (24 px, or 18.66 px bold, and up) at least
  3:1.
- Controls and meaningful graphics (input borders, focus rings, chart lines,
  icons that carry meaning): at least 3:1 against what is next to them.
- Colour never carries meaning alone: a status also has a word or an icon, a
  link inside text is underlined, a required field says so in its label.
- The token pairs that pass today are listed in
  [design-system.md](design-system.md#colour-roles). Recheck them after any
  colour change, with a contrast checker on the hex values in the JSON.

## Keyboard and focus

- Everything that works with a pointer works with the keyboard: Tab and
  Shift+Tab move, Enter and Space act, Escape closes, arrow keys move inside
  composite widgets.
- Tab order follows the reading order. No positive `tabindex`; no keyboard trap
  outside an open modal.
- Focus is always visible: a ring of at least 2 px in `--color-border-focus`,
  offset so it sits on the page background. Never remove an outline without this
  replacement; style `:focus-visible`.
- A focused element is never fully hidden by sticky headers, banners or drawers
  (2.4.11): add scroll padding the height of sticky elements.
- Every page starts with a skip link to the main content.

## Structure

- `<html lang>` names the page language; a part in another language has its own
  `lang`.
- Each page has a unique `<title>`, one `main`, and `header`, `nav` and `footer`
  landmarks; several `nav` elements each get an `aria-label`. The current page's
  link has `aria-current="page"`.
- Headings follow the outline: one `h1`, no skipped levels
  ([design-system.md](design-system.md#type)).
- A link goes somewhere, a button does something. Link text says where it goes,
  out of context too (copy rules: `product/voice-and-tone.md`).
- Help (contact, chat, help page) sits in the same place on every page (3.2.6).

## Images and icons

- An image that carries meaning has `alt` text saying what it shows or does; a
  decorative image has `alt=""`.
- An icon next to a text label gets `aria-hidden="true"`. An icon on its own,
  such as an icon button, gets an accessible name: `aria-label` on the button,
  or visually hidden text.
- A chart has its data or its point in text nearby. Video has captions; audio
  has a transcript.

## Forms

- Every input has a visible `<label>` tied to it (`htmlFor`); a placeholder is
  not a label. Related inputs sit in a `fieldset` with a `legend`.
- Personal data fields carry the right `autocomplete` value (name, email, tel,
  street-address and so on).
- An error is text next to its field, tied with `aria-describedby`, and says how
  to fix it. On submit, focus moves to the first error or to a summary that
  links to each one.
- Do not ask for the same information twice in one flow; fill in what the user
  already gave (3.3.7).

## Dialogs, menus and overlays

- Prefer the native `<dialog>` opened with `showModal()`. Otherwise use
  `role="dialog"`, `aria-modal="true"` and `aria-labelledby` pointing at its
  title.
- On open, focus moves into the dialog and stays there; Escape closes it; on
  close, focus returns to the control that opened it.
- Menus, tabs, comboboxes and other composite widgets follow the keyboard model
  of the matching ARIA Authoring Practices pattern.
- Content that appears on hover or focus (tooltips, previews) can be dismissed
  with Escape, can be hovered itself and stays until dismissed.

## Dynamic content

- Status messages (saved, three results, uploading) are announced without moving
  focus: `role="status"`, or `role="alert"` for errors that need action now.
- A loading region sets `aria-busy="true"` until its content arrives.
- Changing a field never opens a page or a window, or moves focus; that waits
  for a submit (3.2.2).

## Motion

- Animate only inside `@media (prefers-reduced-motion: no-preference)`, or with
  the Tailwind `motion-safe:` variant. With reduced motion, the state still
  changes, instantly or with a short fade.
- Durations and easing come from the motion tokens
  ([design-system.md](design-system.md#motion)).
- Nothing flashes more than three times a second. Content that moves or updates
  on its own for more than five seconds has a pause or stop control.

## Touch and pointer

- Every target is at least 24 by 24 CSS px, or has that much space around it
  (2.5.8). On touch screens aim for 48 px, spacing step 12, which meets the iOS
  (44 pt) and Android (48 dp) guidelines.
- Every drag action has a single-pointer alternative, such as move up and down
  buttons (2.5.7).
- Nothing works only on hover.

## Zoom and reflow

- At 320 CSS px wide (a 1280 px window at 400% zoom) content reflows into one
  column with no horizontal scrolling, except tables, maps and code.
- Text resizes to 200% without loss; containers grow with their text, so no
  fixed heights on text.
- The layout works in portrait and landscape.

## Sign-in

- Signing in needs no memory or transcription test without an alternative
  (3.3.8): allow password managers and paste, and offer a link by email or a
  passkey where the product has accounts.
- A CAPTCHA, if one is unavoidable, offers a non-visual option.

## Resources

- [WCAG 2.2 quick reference](https://www.w3.org/WAI/WCAG22/quickref/)
- [What's new in WCAG 2.2](https://www.w3.org/WAI/standards-guidelines/wcag/new-in-22/)
- [ARIA Authoring Practices Guide](https://www.w3.org/WAI/ARIA/apg/)
- [WebAIM contrast checker](https://webaim.org/resources/contrastchecker/)
