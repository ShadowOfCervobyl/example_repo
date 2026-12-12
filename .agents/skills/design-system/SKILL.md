---
name: design-system
description: Change design tokens and UI building blocks. Edit design/tokens, run npm run tokens:build, style with semantic tokens in Tailwind classes, add icons through the icon registry, put copy in src/content/strings.ts, and build components to the contract. Use when adding a colour or token, styling UI, adding an icon or component, or when check:ui or tokens:check fails.
license: MIT
---

# Design system

Every colour, space, type, radius, shadow and motion value comes from
`design/tokens/`, every icon from one registry, and every string from one file
(`AGENTS.md`, MUST). `design/design-system.md` explains the token flow and what
each token is for, `design/components.md` the component contract and the
inventory, and `design/accessibility.md` the rules every screen meets. This
skill is the procedure.

## The pipeline

```text
design/tokens/*.json
  -> npm run tokens:build
  -> src/styles/tokens.css   one Tailwind v4 @theme block, for the web
  -> src/styles/tokens.ts    the same values, typed, for email and mobile
```

- Edit only the JSON (format and names: `design/tokens/README.md`).
- Never edit `src/styles/tokens.css` or `src/styles/tokens.ts`. They are
  generated, and `npm run tokens:check` fails when they differ from the JSON.
- Commit the JSON and both generated files together.

## Use a token

1. Find the role in `design/design-system.md` and take the token it names.
2. Prefer the Tailwind class: `bg-brand-default`, `p-component-md`,
   `rounded-md`. In CSS use the variable, `var(--color-brand-default)`; in
   TypeScript import `tokens` from `src/styles/tokens.ts`.
3. Components take semantic colours only: `text-foreground-muted`, never
   `text-neutral-500`.
4. No arbitrary values such as `bg-[#3b82f6]` or `p-[13px]`, and no colour in an
   inline style. If no token fits, add one.

## Change or add a token

1. Edit the JSON. A semantic or component colour refers to a primitive,
   `"{primitive.color.<scale>.<step>}"`; it never holds a hex value.
2. Run `npm run tokens:build`. On any finding it writes nothing and names the
   file, the token, the rule and the fix.
3. A changed value reaches every screen that uses the token: search for its
   classes and its variable, and look at those screens.
4. Run `npm run verify`, then commit the JSON with both generated files.

## Add a colour, end to end

Example: an accent colour for highlights, a new role with a new value.

1. Add the raw value to a primitive scale, then a semantic token that refers to
   it, in `design/tokens/tokens.json`:

   ```text
   primitive.color.accent.600
     { "$value": "#7c3aed", "$type": "color" }
   semantic.color.accent.default
     { "$value": "{primitive.color.accent.600}", "$type": "color" }
   ```

2. Run `npm run tokens:build`. It writes `--color-accent-default`, which gives
   the classes `bg-accent-default`, `text-accent-default` and
   `border-accent-default`.
3. Check the contrast of every pair the colour will be used in, with a contrast
   checker on the hex values: 4.5:1 for text, 3:1 for large text and controls
   (`design/accessibility.md`, Contrast). Here, `#7c3aed` on the default
   background (`#ffffff`) is 5.7:1, so it passes as text; on the inverse
   background (`#0f172a`) it is 3.1:1, so it fails as text there.
4. Add the role to the Colour roles table in `design/design-system.md`, and the
   pairs that pass to the list under it.
5. Use it through its classes, or `var(--color-accent-default)` in CSS. Never
   the primitive (`bg-accent-600`) in a component.
6. Run `npm run verify` (it runs `tokens:check` and `check:ui`), then commit the
   JSON, both generated files and the doc together.

Shadows and a dark mode need the build taught first, test first: see Space,
radius, shadow and Modes in `design/design-system.md`.

## Icons

- Icons come only from `src/components/icons/icon-registry.ts`, rendered with
  `Icon` from `src/components/icons/Icon.tsx`. Nothing else imports
  `lucide-react`; lint rejects it.
- To add one, import the glyph in the registry under a kebab-case name, then
  render `<Icon name="the-name" />`.
- Sizes: `sm`, `md` (the default) and `lg` are 16, 20 and 24 px. The icon takes
  the text colour, so `text-*` classes colour it.
- Next to a text label, leave out `label` and the icon stays hidden from screen
  readers. An icon on its own needs a name: pass `label`, or put `aria-label` on
  an icon-only button (`design/accessibility.md`, Images and icons).

## Copy

Every user-facing string lives in `src/content/strings.ts` and follows
`product/voice-and-tone.md`. Components take text as props: `src/app/page.tsx`
passes `STRINGS.feedback` to the feedback prompt. Write new copy with the
`ux-writing` skill; `npm run check:ui` fails on a banned phrase anywhere in that
file.

## Components

1. Look in the inventory in `design/components.md` and in `src/components/ui/`.
   Extend a component before you add a near copy.
2. Choose the layer and the folder (`design/components.md`, Layers and Where
   they live).
3. Design every state and write its copy first (`design/design-workflow.md`).
4. Write the test first; it finds elements by role and accessible name.
5. Build to the contract in `design/components.md`.
   `src/components/ui/Button.tsx` is the reference: a named export whose props
   extend the native element's props, `ref` and `className` passed through, a
   `variant` prop mapped to a fixed set of token classes, no text of its own,
   and motion only under `motion-safe:`.
6. Add or update the component's row in the inventory.

A component kit such as shadcn/ui is a phase 1 choice with an ADR, and its
packages need the user's yes first (`docs/guardrails.md`).

## When a check fails

| Finding                                                | Fix                                                                |
| ------------------------------------------------------ | ------------------------------------------------------------------ |
| `tokens-drift`: a generated file is out of date        | run `npm run tokens:build` and commit both files; never edit them  |
| `token-value`: a semantic colour is not a reference    | add the hex to a primitive scale and refer to it                   |
| `raw-color`, `raw-px` or `raw-font` from `check:ui`    | use the token's class or variable; if none fits, add a token first |
| `banned-phrase` from `check:ui`                        | rewrite the string in `src/content/strings.ts` (`ux-writing`)      |
| lint: `lucide-react` imported outside the icons folder | add the icon to the registry and render `Icon`                     |
