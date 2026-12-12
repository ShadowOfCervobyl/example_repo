# Design workflow

How a screen or component goes from a need to merged code, with any design tool,
an AI generator or none. What good UX looks like:
[ux-guidelines.md](ux-guidelines.md). Tokens:
[design-system.md](design-system.md). Building blocks:
[components.md](components.md). Checks: [accessibility.md](accessibility.md).

## When

- Phase 1 (Architect) lays the design-system foundation: the brand intent
  becomes tokens, the first shared components exist, and each critical journey
  in `product/prd.md` has a flow in `design/ux-flows/`.
- Phase 2 (Build) runs the steps below for every slice that adds or changes UI.

## Steps

1. **Brief.** Write down who the screen is for (`product/personas.md`), the job
   it does, the journey it belongs to (`product/prd.md`), the brand intent
   (`product/brand.md`) and the event that shows it worked
   (`product/metrics.md`). The brief lives in the journey's flow file.
2. **Research.** Look at how similar products solve the same screen
   ([ux-guidelines.md](ux-guidelines.md#research-first)). Note what users will
   expect before deciding where to differ.
3. **Sketch and write.** Sketch the layout and write the real copy for every
   state: empty, loading, error, success, and offline where it applies. Copy
   follows `product/voice-and-tone.md`.
4. **Explore.** Make two or three options with whatever tool fits. Give the tool
   the brief, the sketch, the tokens and the component inventory, and ask it to
   use only those. Choose against the brief, not against taste.
5. **Build.** Write the test first, then the screen from existing components and
   tokens. Generated code is a draft: it meets the same contract
   ([components.md](components.md#contract)) and review as code written by hand.
6. **Align.** `npm run check:ui` rejects raw colours (named ones too), font
   stacks and lengths in absolute units such as px; `npm run lint` checks the
   accessibility rules it can. Fix a finding with a token, or add the token
   first.
7. **Check access.** Run the journey's axe smoke spec and the checks by hand in
   [accessibility.md](accessibility.md#how-it-is-checked).
8. **Review in the running app.** Open every state at 320 px and at desktop
   width, compare it with the brief, and show it to the user.
9. **Record.** Update the component inventory, the flow file (with a link to any
   design file) and, when the design system changed, an ADR in
   `tech/decisions/`.

## Working with AI tools

- Give context, not adjectives: the brief, the sketch, the states, the copy, the
  token names and the components that exist.
- Ask for semantic tokens and existing components. Output with raw values, new
  one-off components or placeholder copy goes back.
- A generator falls back on generic layouts. A sketch, or a reference screen
  with "follow this layout", keeps it on the brief.
- Ask for one screen or component at a time, then review it before the next.

## Design files

- The repo is the source of truth: tokens in `design/tokens/`, components in
  code. A design tool mirrors them and does not lead.
- Name things in design files as in code: a component's frame carries the
  component's name, and its variants the values of its `variant` prop.
- A tool whose files diff well can keep them in a folder under `design/`,
  committed with the change; otherwise link to them from the flow file.
- Token changes made in a tool come back as edits to the JSON
  ([tokens/README.md](tokens/README.md#design-tools)).
- Design changes go on a branch and through review, like code.

## Anti-patterns

| Pattern                                 | Why it fails                                                  |
| --------------------------------------- | ------------------------------------------------------------- |
| Copying a style without a reason        | It fits neither the users nor the brand.                      |
| Letting a generator set the direction   | It returns a generic layout; give it a brief and a sketch.    |
| Designing only the happy path           | Empty, error and loading states ship unfinished.              |
| Placeholder copy                        | It ships. Write the real copy before the layout is final.     |
| A one-off colour, size or spacing value | It drifts between screens; add a token.                       |
| Primitive colours in components         | A rebrand or a dark theme cannot reach them.                  |
| Motion for decoration                   | It slows the task and distracts; motion shows a state change. |
