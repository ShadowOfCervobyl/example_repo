---
name: accessibility
description: Build and check UI to WCAG 2.2 AA. Semantic HTML, keyboard and focus, accessible names, token contrast and reduced motion while you build; an axe smoke spec in tests/e2e per critical journey; and the checks by hand that axe cannot do. Use for any UI change, a new screen or journey, an axe violation, or when asked about accessibility, a11y, WCAG, screen readers or keyboard use.
license: MIT
---

# Accessibility

Every screen meets WCAG 2.2 level AA. `design/accessibility.md` holds the rules
and how they are checked; item 8 of `docs/definition-of-done.md` asks for the
evidence. Lint and axe find about half of all issues. The rest depends on how
you build and on the checks by hand below.

## While you build

Each item names its section in `design/accessibility.md`; read it before you
build that part.

- **Semantics.** The native element first: a `button` acts, an `a` goes
  somewhere, every input has a visible `label`. ARIA only where HTML has no
  element (`design/components.md`, Contract). One `h1`, no skipped heading
  levels, and the landmarks `header`, `nav`, `main` and `footer` (Structure).
- **Names.** Every control has an accessible name a user would say. An image
  that carries meaning has `alt` text; a decorative one has `alt=""`. An icon on
  its own gets a name through the `label` prop of `Icon`
  (`src/components/icons/Icon.tsx`) or `aria-label` on its button (Images and
  icons).
- **Keyboard and focus.** Everything works with Tab, Shift+Tab, Enter, Space and
  Escape. The focus ring stays visible and never disappears under a sticky
  header. A dialog takes focus in and gives it back on close (Keyboard and
  focus; Dialogs, menus and overlays).
- **Contrast.** Colours come from semantic tokens, in the pairs listed as
  passing in `design/design-system.md` (Colour roles). A new pair is checked
  before it ships (the `design-system` skill, Add a colour). Colour never
  carries meaning alone (Contrast).
- **Motion.** Animate only under `motion-safe:`, with the motion tokens; with
  reduced motion the state still changes (Motion).
- **Forms and status.** An error sits next to its field, tied with
  `aria-describedby`, and says how to fix it. A status message uses
  `role="status"` (Forms; Dynamic content).
- **Targets and zoom.** Targets are at least 24 by 24 CSS px, 48 px on touch
  (the `min-h-12` of `src/components/ui/Button.tsx`). Content reflows at 320 px
  wide and text resizes to 200% (Touch and pointer; Zoom and reflow).

## Test it

- Unit tests find elements by role and accessible name (`getByRole`), as
  `src/modules/feedback/FeedbackPrompt.test.tsx` does. A control the test cannot
  find by its name is a bug.
- `npm run lint`, part of `npm run verify`, runs the jsx-a11y rules.
- Each critical journey in `product/prd.md` gets a smoke spec in `tests/e2e/`
  that runs axe. `npm run verify:full` runs them all.

To add a journey to the smoke specs:

1. Take its steps from `product/prd.md` (Critical journeys) and its flow from
   `design/ux-flows/`.
2. Create `tests/e2e/<journey>.spec.ts` (`docs/naming.md`), shaped like
   `tests/e2e/home.spec.ts`: one `test.describe` tagged `@smoke`.
3. Walk the journey as a user does, with `getByRole` and `getByLabel` and the
   names from `STRINGS` in `src/content/strings.ts`.
4. After each step that changes the page (load, open, submit, error), call
   `expectNoAxeViolations(page)` from `tests/e2e/axe.ts`.
5. Add a keyboard test for the main action: reach it with Tab, act with Enter or
   Space, and check where focus lands.
6. Stop `npm run dev` (`docs/testing.md`), then run `npm run test:e2e:smoke`.
   Watch the spec fail before the screen exists, then pass.

```ts
test.describe("sign-up", { tag: "@smoke" }, () => {
  test("creates an account", async ({ page }) => {
    await page.goto("/sign-up");
    await expectNoAxeViolations(page);

    await page.getByLabel(STRINGS.signUp.emailLabel).fill("ada@example.com");
    await page.getByRole("button", { name: STRINGS.signUp.submit }).click();

    await expect(page.getByRole("status")).toHaveText(STRINGS.signUp.done);
    await expectNoAxeViolations(page);
  });
});
```

Fix a violation in the markup, the copy or the tokens. Never disable an axe
rule, drop a tag from `tests/e2e/axe.ts` or skip a spec to get green
(`AGENTS.md`, MUST NOT).

## Check by hand

axe cannot tell whether a name makes sense, whether the focus order is logical,
or whether a screen reader user can finish the task. Before you call a UI change
done:

1. Keyboard only: run the whole journey. Focus stays visible, follows the
   reading order, never gets trapped, and returns after a dialog closes.
2. Screen reader: VoiceOver on macOS or iOS, NVDA on Windows, TalkBack on
   Android. Names, roles, states and announcements make sense out of context.
3. 200% zoom and 320 px width: nothing is lost, nothing scrolls sideways.
4. Reduced motion on: the states still change, and nothing animates.
5. Forced-colours mode: focus rings, borders and icons stay visible.
6. Touch: targets are large enough, and every drag has a single-pointer
   alternative.

Report what you checked and what you saw (definition of done, items 8 and 14).
If you cannot run a check here, such as a screen reader, say so in the report
and ask the user to run it. Never report it as passed.
