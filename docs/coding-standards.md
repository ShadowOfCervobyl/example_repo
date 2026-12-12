# Coding standards

How code is written in this repository, and the check behind each rule.
`AGENTS.md` states the rules; this file explains them. Where code goes and which
imports are allowed: `tech/architecture.md`. Names: [naming.md](naming.md).
Tests: [testing.md](testing.md).

`npm run lint` fails on any error or warning. The pre-commit hook lints the
staged files and `npm run verify` lints them all (`docs/git-and-ci.md`). Fix the
code a finding points at; never switch the rule off (`AGENTS.md`).

## TypeScript

| Rule                                                                           | Check                                            |
| ------------------------------------------------------------------------------ | ------------------------------------------------ |
| Strict mode, with `noUncheckedIndexedAccess` and `noImplicitOverride`          | `npm run typecheck` (`tsconfig.json`)            |
| No `any`: take `unknown` and narrow it, or write the type                      | `@typescript-eslint/no-explicit-any`             |
| No `!` non-null assertions: handle the missing value                           | `@typescript-eslint/no-non-null-assertion`       |
| No `@ts-ignore`; `@ts-expect-error` only with a written reason                 | `@typescript-eslint/ban-ts-comment`              |
| Object shapes are `interface`; `type` is for unions, intersections and aliases | `@typescript-eslint/consistent-type-definitions` |
| Imports used only as types are `import type`                                   | `@typescript-eslint/consistent-type-imports`     |
| Every promise is awaited, returned or given a `catch`                          | `@typescript-eslint/no-floating-promises`        |
| No unused variables; start an unused argument's name with `_`                  | `@typescript-eslint/no-unused-vars`              |
| `const` unless the value changes; never `var`                                  | `prefer-const`, `no-var`                         |
| No `as` to quiet the compiler: narrow with a check, or validate the value      | review                                           |

- Data from outside the app (request bodies, webhooks, third-party responses,
  model output) is `unknown` until it is validated on the server
  (`tech/security.md`, Trust boundaries).
- Prefer a discriminated union to several boolean flags, and `as const` for
  fixed data.

## React and Next.js

- Components are Server Components by default. `'use client'` makes the file and
  everything it imports client code that ships to the browser, so put it on the
  smallest component that needs state, effects or browser APIs, never on a
  layout. Check: review, and the JavaScript budget in `tech/performance.md`.
- Fetch data on the server, in a Server Component, a route handler or a server
  action; never in `useEffect`. Check: review.
- Reading `headers()`, `cookies()` or `searchParams` makes a route render on
  every request, so read them only in the component that needs them. Check: the
  route list that `npm run build` prints marks each route static or dynamic.
- Client code sees only `NEXT_PUBLIC_` variables, which are built into the
  bundle (`tech/security.md`, Secret env files). Check: review.
- Hooks follow the rules of hooks and list every dependency. Check:
  `react-hooks/rules-of-hooks` and `react-hooks/exhaustive-deps`.
- Routes in `src/app/` compose sections and hold no logic; logic lives in a
  module (`tech/architecture.md`, Folders). Check: review.
- Route files (`page.tsx`, `layout.tsx`, `route.ts` and the rest) export what
  Next.js expects, a default export for pages and layouts; all other files use
  named exports. Check: review.
- Every component meets the contract in `design/components.md` and the rules in
  `design/accessibility.md`. Check: the `jsx-a11y` lint rules, component tests
  and the smoke specs with axe ([testing.md](testing.md)).

## Imports and boundaries

- Import from `src/` with the `@/` alias, such as `@/lib/<file>`; a relative
  import goes no higher than the parent folder (`../`). Group imports: packages,
  then `@/`, then relative. Check: review.
- Use another module only through `@/modules/<name>`; inside a module, a
  relative import stays inside it; shared folders have no barrel files; only the
  icons folder imports `lucide-react`. Check: ESLint `no-restricted-imports` for
  import and export declarations, and `no-restricted-syntax` for `import()` and
  for index files, where only `src/modules/<name>/index.ts` may exist
  (`tech/architecture.md`, Boundaries and their checks).
- Shared folders never import a module or a route, and `src/lib/` imports no
  component (`tech/architecture.md`, Folders). A new top-level folder in `src/`
  changes the architecture and needs an ADR. Check: review.
- No unused files, exports or dependencies. Check: `npm run deadcode` (knip);
  run it after you add or remove exports or packages.
- A new package needs the user's approval (`docs/guardrails.md`).

## Size limits

ESLint fails code that breaks one of these limits; blank lines and comments do
not count. Test files (`*.test.*`, `*.spec.*` and everything in `tests/`) are
exempt from the two length limits and keep the other three.

| Limit                 | Maximum | Rule                     | How to get under it                                                       |
| --------------------- | ------: | ------------------------ | ------------------------------------------------------------------------- |
| Lines per function    |      50 | `max-lines-per-function` | move each step into a named function                                      |
| Lines per file        |     300 | `max-lines`              | split the file by responsibility; a module adds files behind `index.ts`   |
| Cyclomatic complexity |      10 | `complexity`             | return early; turn a chain of `if` or `case` branches into a lookup table |
| Nesting depth         |       3 | `max-depth`              | return early; move the inner block into its own function                  |
| Parameters            |       4 | `max-params`             | pass one object whose type is an interface                                |

A component is a function too: split a long one into smaller components.

## Design values, copy and icons

- Colour, space, type, radius, shadow and motion come only from tokens, used as
  Tailwind classes or CSS variables (`design/design-system.md`, Using tokens).
  Check: `npm run check:ui` reports raw colours (hex, colour functions, named
  colours), lengths in px, pt, pc, cm, mm, in or Q, and font stacks in the
  JavaScript, TypeScript and CSS files in `src/`, except the copy in
  `src/content/strings.ts`; ESLint reports a number for a length in an inline
  JSX `style`, which React turns into px.
- `src/styles/tokens.css` and `src/styles/tokens.ts` are generated. Edit
  `design/tokens/`, then run `npm run tokens:build`. Check:
  `npm run tokens:check` reports any difference.
- User-facing text lives in `src/content/strings.ts`, written to
  `product/voice-and-tone.md`; components take it as props. Check:
  `npm run check:ui` rejects banned phrases in that file; review finds text
  anywhere else.
- Icons come only through `src/components/icons` (`design/components.md`,
  Icons). Check: ESLint `no-restricted-imports`, and `no-restricted-syntax` for
  `import()`.

## Errors and logging

- Handle an error where you can act on it, or let it propagate; never swallow
  it. Check: `no-empty` rejects an empty `catch` block; review does the rest.
- Validate input where it crosses a trust boundary, on the server
  (`tech/security.md`, Trust boundaries).
- The user sees a plain message from the strings file; stack traces and database
  errors go only to the server logs (`tech/api-spec.md`, `tech/security.md`,
  Logging). Check: review.
- No `console.log` in committed code; `console.warn` and `console.error` are
  allowed. Check: `no-console`.

## Comments and leftovers

- A comment says why the code does something; the code says what it does. Check:
  review.
- No commented-out code: delete it, git keeps the history. No placeholders
  either (`docs/guardrails.md`, No placeholders in code). Check: review.

## Scripts

Repository scripts in `scripts/` are ES modules (`.mjs`) that use Node built-ins
only, each with a test next to it. How to add one: `scripts/README.md`.

## Formatting

Prettier formats every file. The pre-commit hook formats the staged files, and
`npm run format:check` fails on any file that differs; `npm run format` fixes
them all.
