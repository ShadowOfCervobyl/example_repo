# Design system

One token system serves every surface: web app, admin, marketing pages, email
and mobile. Tokens hold every colour, space, type, radius, shadow and motion
value; `AGENTS.md` states the rule, this file explains how to follow it. The
brand's intent comes from `product/brand.md`, copy rules from
`product/voice-and-tone.md`. Building blocks: [components.md](components.md).
Accessibility rules: [accessibility.md](accessibility.md).

Never create a palette, spacing scale or type ramp for one surface. When a
surface needs a value the tokens lack, add the token first, then use it.

## Token flow

1. Edit the JSON in `design/tokens/` (format:
   [tokens/README.md](tokens/README.md)).
2. Run `npm run tokens:build`. It writes `src/styles/tokens.css`, one Tailwind
   v4 `@theme` block, and `src/styles/tokens.ts`, the same values as a typed
   object.
3. Commit the JSON and both generated files together.

The generated files are never edited by hand. `npm run tokens:check`, part of
`npm run verify`, fails when they differ from what the JSON produces.

| Surface               | Reads                   | How                                           |
| --------------------- | ----------------------- | --------------------------------------------- |
| Web                   | `src/styles/tokens.css` | Tailwind classes, or `var(--<name>)` in CSS   |
| Email                 | `src/styles/tokens.ts`  | inline styles in the templates, `src/emails/` |
| Mobile (React Native) | `src/styles/tokens.ts`  | the mobile swap in `tech/tech-stack.md`       |

## Using tokens

The build drops the tier (`primitive`, `semantic`, `component`) and turns the
first group into a Tailwind v4 namespace, so each token is a CSS variable and,
through Tailwind, a set of classes. Full mapping:
[tokens/README.md](tokens/README.md#names).

| Token                           | CSS variable             | Tailwind class                           |
| ------------------------------- | ------------------------ | ---------------------------------------- |
| `semantic.color.brand.default`  | `--color-brand-default`  | `bg-brand-default`, `text-brand-default` |
| `semantic.space.component.md`   | `--spacing-component-md` | `p-component-md`, `gap-component-md`     |
| `primitive.space.4`             | `--spacing-4`            | `p-4`, `size-4`                          |
| `primitive.radius.md`           | `--radius-md`            | `rounded-md`                             |
| `primitive.fontSize.base`       | `--text-base`            | `text-base`                              |
| `primitive.fontWeight.semibold` | `--font-weight-semibold` | `font-semibold`                          |
| `primitive.lineHeight.normal`   | `--leading-normal`       | `leading-normal`                         |
| `primitive.duration.normal`     | `--duration-normal`      | `duration-(--duration-normal)`           |
| `primitive.easing.out`          | `--ease-out`             | `ease-out`                               |

- Prefer the class. In CSS use the variable: `var(--color-brand-default)`. In
  TypeScript (email, mobile) import `tokens` from `src/styles/tokens.ts`.
- Colours: semantic tokens only (`bg-brand-default`, never `bg-brand-600`). A
  rebrand or a dark theme then changes token values, not components.
- Spacing: `component-*` inside a component, `layout-*` between page sections,
  the numbered steps for anything else (icon sizes, alignment).
- No arbitrary values for design values (`bg-[#3b82f6]`, `p-[13px]`, a colour in
  an inline `style`). `npm run check:ui` rejects raw colours (hex, colour
  functions and named colours such as `red`; `transparent` and `currentColor`
  are fine), lengths in px, pt, pc, cm, mm, in or Q, and font stacks in the
  JavaScript, TypeScript and CSS files in `src/`, except the copy in
  `src/content/strings.ts`; its finding says which token to use. If none fits,
  add one. ESLint rejects a number for a length in an inline `style`, such as
  `style={{ padding: 16 }}`, because React turns it into px.

## Colour roles

| Token                        | Use for                                                                      |
| ---------------------------- | ---------------------------------------------------------------------------- |
| `--color-background-default` | the page                                                                     |
| `--color-background-subtle`  | cards, sidebars, grouped sections                                            |
| `--color-background-muted`   | hover and pressed fills, read-only fields                                    |
| `--color-background-inverse` | tooltips, toasts                                                             |
| `--color-foreground-default` | body text, headings, icons that carry meaning                                |
| `--color-foreground-muted`   | secondary text: hints, captions, timestamps                                  |
| `--color-foreground-subtle`  | disabled text only                                                           |
| `--color-foreground-inverse` | text on inverse, brand and status fills                                      |
| `--color-border-default`     | dividers and card edges (decoration)                                         |
| `--color-border-strong`      | outlines that identify a control: inputs, checkboxes                         |
| `--color-border-focus`       | focus rings                                                                  |
| `--color-brand-default`      | primary buttons, links, the selected state                                   |
| `--color-brand-hover`        | hover and pressed state of brand elements                                    |
| `--color-brand-subtle`       | tinted backgrounds: selected rows, callouts                                  |
| `--color-brand-text`         | brand-coloured text on light backgrounds                                     |
| `--color-status-<state>`     | status text, icons and borders: `<state>` is success, warning, error or info |

Pairs that meet WCAG 2.2 AA with today's values. "Light backgrounds" means the
default, subtle, muted and brand-subtle backgrounds. Recheck the pairs after any
colour change ([accessibility.md](accessibility.md#contrast)).

- Default text: on light backgrounds.
- Muted text: on the default and subtle backgrounds only; it falls just short on
  muted and brand-subtle.
- Inverse text: on the inverse background and on brand and status fills.
- Brand, brand-text and status colours as text: on light backgrounds.
- Strong and focus borders: at least 3:1 on light backgrounds and on the inverse
  background. The default border is too light to mark a control alone.
- Subtle text: fails on light backgrounds, so use it for disabled text only.

## Type

| Token                      | Use for                                  |
| -------------------------- | ---------------------------------------- |
| `--text-xs`                | helper text, timestamps, badges          |
| `--text-sm`                | secondary text, labels, navigation       |
| `--text-base`              | body text (the default)                  |
| `--text-lg`                | lead paragraphs                          |
| `--text-5xl`, `--text-6xl` | hero and display text on marketing pages |

| Heading | Size          | Weight               |
| ------- | ------------- | -------------------- |
| h1      | `--text-4xl`  | `bold`               |
| h2      | `--text-3xl`  | `bold`               |
| h3      | `--text-2xl`  | `semibold`           |
| h4      | `--text-xl`   | `semibold`           |
| h5      | `--text-lg`   | `medium`, muted text |
| h6      | `--text-base` | `medium`, muted text |

- One `h1` per page and no skipped levels: choose the level for the document
  outline, then take its size and weight from the table.
- Weights: `regular` for body text, `medium` for labels and navigation.
- Line heights: `--leading-tight` for headings, `--leading-normal` for body and
  interface text, `--leading-relaxed` for long reading.
- Hero text may scale with the viewport between two steps,
  `clamp(var(--text-5xl), 6vw, var(--text-6xl))`; check it at 200% zoom.
- Typefaces are `fontFamily` tokens, which become `--font-<name>` and the
  `font-<name>` class. Phase 1 chooses them from the type intent in
  `product/brand.md` and loads them with the framework's font loader. Until then
  pages use the system font stack from Tailwind's base styles; a token named
  `sans` becomes the page default.

## Space, radius, shadow

- Component spacing, `--spacing-component-xs` to `-xl`: gaps and padding inside
  a component. `md` is the default padding of buttons, inputs and cards; `xs`
  separates an icon from its label.
- Layout spacing, `--spacing-layout-sm` to `-xl`: space between page sections,
  from related groups (`sm`) to major sections (`xl`).
- Radius: `--radius-md` for buttons, inputs and cards; `sm` for small parts such
  as checkboxes and badges; `lg` to `2xl` for large surfaces such as dialogs and
  sheets; `full` for pills and avatars; `none` for sharp edges. How round is the
  brand's call (`product/brand.md`).
- Shadow: no tokens yet. The build cannot write the composite `shadow` type, so
  teach `scripts/build-tokens.mjs` the type (test first) before adding the first
  one. Until then show depth with background steps and borders.

## Motion

Motion shows a change of state (opened, moved, saved), never decoration.

- Duration: `--duration-normal` by default; `instant` for press feedback; `fast`
  for hover and colour changes; `slow` for large surfaces such as drawers and
  page transitions; `slower` only with a stated reason.
- Easing: `--ease-out` for elements that enter or leave the screen,
  `--ease-in-out` for elements that stay on screen and move or resize.
- A `transition` class with no duration or easing class takes
  `--duration-normal` and `--ease-in-out`.
- Reduced motion: [accessibility.md](accessibility.md#motion).

## Modes

The build writes one set of values, a light theme. If `product/brand.md` asks
for a dark mode, phase 1 adds a dark set of semantic colours, teaches the build
to write it (test first) and records the choice in an ADR in `tech/decisions/`.
Components that use semantic colours only need no change.

## Add a colour

These steps add a colour inside the palette chosen in phase 1. A new palette or
typeface changes the direction the user chose then, so ask the user first.

1. Choose the role. For a new role, add a semantic token that references a
   primitive: `"{primitive.color.<scale>.<step>}"`. For a new raw value, add it
   to a primitive scale first (hex), then reference it. A semantic colour with a
   raw value fails the build.
2. Run `npm run tokens:build`. A finding names the token and says how to fix it.
3. Check the contrast of every pair the colour will be used in, and update the
   pairs above.
4. Use it through its classes (`bg-<name>`, `text-<name>`, `border-<name>`) or
   `var(--color-<name>)`.
5. Commit the JSON with both generated files. `npm run verify` runs
   `tokens:check` and `check:ui`.

## Product-wide governance

One project owns one token source. Derive semantic roles from primitive values,
component decisions from semantic roles and platform bindings from the same
source. Keep visual constants in the source only. Add missing roles before use.
Review focus, borders, density, type, motion and breakpoints across every
selected platform. Validate references, theme parity and regenerated bindings.
Keep the current component inventory in `design/components.md` and update
project-design whenever the direction changes.

## Guard coverage

The UI check parses JSX to catch literal SVG paint, arbitrary class values and
numeric lengths in directly referenced style objects. ESLint covers inline
numeric lengths. Review computed styles, indirect aliases and native APIs
against generated bindings. These checks complement the component-only rule for
page entry points.

## Interchange

Run `python3 -B scripts/platforms/bindings.py dtcg` to print the graph with
structured sRGB colors, dimensions and durations for DTCG 2025.10 consumers. It
preserves aliases. The supported input subset uses hex RGB, pixel dimensions and
millisecond durations. Use `compose` or `react-native` as the argument for the
status panel action and gap bindings. Generate into the chosen platform's build
directory. These adapters require platform compilation when adopted. CI checks
the interchange format and propagates a changed role through both emitters and
the Swift theme.
