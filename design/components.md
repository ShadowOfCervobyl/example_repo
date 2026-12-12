# Components

Where UI components live, what each layer may do, the contract every component
meets, and the inventory. Token roles: [design-system.md](design-system.md).
Accessibility rules: [accessibility.md](accessibility.md). Code rules and names:
`docs/coding-standards.md` and `docs/naming.md`.

## Layers

| Layer     | Examples                                    | May                                                   | May not                                            |
| --------- | ------------------------------------------- | ----------------------------------------------------- | -------------------------------------------------- |
| Primitive | button, input, checkbox, dialog, badge      | render one element or a fixed group; take props       | hold business logic, fetch data                    |
| Composed  | form field, search bar, menu, pagination    | combine primitives; keep local UI state (open, value) | call the server                                    |
| Section   | navigation bar, pricing table, account form | fetch data in a Server Component; lay out a region    | be imported except through its module's `index.ts` |

## Where they live

- `src/components/ui`: shared primitives and composed components, one component
  per file, no barrel file.
- `src/components/icons`: the icon registry and the `Icon` component (see
  [Icons](#icons)).
- `src/modules/<name>/`: components that belong to one module, sections
  included. Other modules use them only through `@/modules/<name>`. Move a
  component to the shared ui folder when a second module needs it.
- `src/app/`: routes only; a page composes sections and holds no logic.

## Contract

Every component:

- Is a named export with typed props, one component per file.
- Passes `className` and other native props to its root element, `ref` included
  (React 19 takes `ref` as a prop), so callers can place it.
- Styles with Tailwind classes on tokens only. A variant is a typed prop
  (`variant: "primary" | "secondary"`) mapped to a fixed set of classes.
- Holds no user-facing text: callers pass it in from `src/content/strings.ts`.
- Uses the native element first (`button`, `a`, `input`, `dialog`) and adds ARIA
  only where HTML has no element for the job.
- Has every state it can be in: default, hover, focus, active, disabled, and
  loading or error where they apply. Screen states (empty, offline) are in
  [ux-guidelines.md](ux-guidelines.md).
- Is a Server Component unless it needs browser APIs or interactivity; then
  `'use client'` goes on this component only, never on a layout.
- Has a test next to it that finds elements by role and accessible name
  (`getByRole`). A `data-testid` is the fallback when no role fits.

## Icons

- Icons come only through the icons folder: add the icon to the registry, then
  render it with `Icon`. Nothing else imports `lucide-react`; lint rejects it.
- Three sizes: 16, 20 and 24 px, the spacing steps `size-4`, `size-5` and
  `size-6`. Use 16 next to small text, 20 next to body text, 24 on its own.
- Icons take the text colour (`currentColor`), so `text-*` classes colour them.
- One stroke width and style for the whole product, from the icon intent in
  `product/brand.md`.
- An icon next to a text label is decorative and hidden from assistive
  technology; an icon on its own needs an accessible name
  ([accessibility.md](accessibility.md#images-and-icons)).
- Brand logos are not icons: each is its own component with alt text, sized as
  `product/brand.md` says.

## Kits

A component kit such as shadcn/ui is a phase-1 choice, recorded in an ADR. Its
packages are new dependencies, so the user approves them first. Kit components
live in the shared ui folder, follow the contract above and are restyled to the
tokens.

## Inventory

One row per shared component, sections excluded. Update the row in the change
that adds, changes or retires the component.

| Status     | Meaning                                            |
| ---------- | -------------------------------------------------- |
| Draft      | designed, not built                                |
| Beta       | built; the API may still change                    |
| Stable     | in use; change the API only by deprecating the old |
| Deprecated | replaced; not for new code                         |

| Component | Layer     | Status | Notes                                                                                    |
| --------- | --------- | ------ | ---------------------------------------------------------------------------------------- |
| `Icon`    | primitive | Beta   | renders an icon from the registry                                                        |
| `Button`  | primitive | Beta   | native button; `primary` and `secondary` variants; `aria-pressed` shows a pressed toggle |
| `<Name>`  | `<layer>` | Draft  | `<what it is for; variants; the replacement>`                                            |

## Add a component

1. Look in the inventory and in the shared ui folder; extend a component before
   adding a near copy.
2. Choose the layer and the folder from the tables above.
3. Design every state and write its copy first
   ([design-workflow.md](design-workflow.md)).
4. Write the test, see it fail, then build the component.
5. Add its row to the inventory as Beta.

## Retire a component or an API

1. Mark the old component or prop `@deprecated` in JSDoc, naming the
   replacement, and set the row to Deprecated.
2. Move every caller to the replacement.
3. Delete the old code (`npm run deadcode` lists unused exports) and its row.

## Page composition

Use PageFrame for the main landmark, Introduction for the page heading and
supporting text, and Steps for an accessible ordered sequence. These patterns
live in `src/components/patterns/`. The demo in `src/app/page.tsx` composes them
with a public feature component.

Before adding a component search the registry by purpose. Inspect the nearest
pattern and reuse its token roles, density, states and interaction model. Extend
a compatible variant or build a shared component. Document API, examples,
ownership, loading, empty, error, disabled, focus and success states as
applicable. Test appearance, keyboard and screen reader behavior before
composing the page.

`npm run check:ui` rejects intrinsic JSX tags, unapproved imports, spread props
and visual overrides in page files. Review dynamic composition, platform
adapters and rendered results separately.
