# Architecture

The big picture, the module map, the boundaries between modules and the check
behind each boundary. Phase 1 fills in the module map; after that, update it in
the change that adds, renames or removes a module. Decisions are ADRs in
[decisions/](decisions/).

## Big picture

One Next.js app ([ADR-001](decisions/adr-001-framework-choice.md)), built and
deployed as one unit: a modular monolith. Each feature lives in a module with
its own folder, public API, tests and README, so one person or agent can change
it without reading the rest.

```
browser -> middleware (session check, once auth exists)
        -> src/app/ route: composes, holds no logic
        -> @/modules/<name>: logic, data access, server actions
        -> data store and external services (chosen in phase 1)
```

Pages render on the server by default and call module functions there. A client
component gets its data, and the server actions it calls, as props from the
server component that renders it, so client code never imports another module.
Every request that changes data checks the session and validates its input on
the server (`tech/security.md`).

## Folders

| Folder                   | Holds                                                                |
| ------------------------ | -------------------------------------------------------------------- |
| `src/app/`               | routes, layouts and route handlers; they compose, with no logic      |
| `src/modules/<name>/`    | one feature: logic, data access, server actions, its sections, tests |
| `src/components/ui`      | shared primitives and composed components (`design/components.md`)   |
| `src/components/icons`   | the icon registry and `Icon`; the only importer of `lucide-react`    |
| `src/content/strings.ts` | every user-facing string (`product/voice-and-tone.md`)               |
| `src/lib/`               | shared code with no feature logic: `analytics`, helpers              |
| `src/emails/`            | email templates, styled from `src/styles/tokens.ts`                  |
| `src/styles/`            | `globals.css` and the generated `tokens.css` and `tokens.ts`         |
| `src/types/`             | types that several folders share, such as the API envelope           |

Dependencies point one way: `src/app/` uses modules and shared folders; a module
uses other modules' public APIs and shared folders; shared folders (everything
outside `src/app/` and `src/modules/<name>/`) never import a module or a route,
and `src/lib/` imports no component.

## Modules

A module is `src/modules/<name>/`, named in kebab-case (`docs/naming.md`):

- `index.ts` is its public API and the only file other code imports, as
  `@/modules/<name>`. It exports what callers need and nothing else, and runs no
  code on import.
- `README.md` says what the module does, lists its public API, the data it owns,
  the events it fires and the modules it uses.
- Unit tests sit next to the code; tests across modules go in
  `tests/integration/` (`docs/testing.md`).
- The module owns its data: its tables and queries live inside it, and other
  modules read or change that data only through its public API
  (`tech/data-model.md`).
- Inside the folder, organise files as the module needs.

Make a module for a feature with its own data or rules, usually a core entity
from `product/prd.md`. A helper with no feature logic goes to `src/lib/`. A
component that a second module needs moves to the shared components folder.

## Module map

One row per module. Phase 1 writes the first rows from the core entities in
`product/prd.md`.

| Module     | Purpose                                                            | Owns            | Public API       | Uses        |
| ---------- | ------------------------------------------------------------------ | --------------- | ---------------- | ----------- |
| `feedback` | demo: asks whether a page was useful; delete it with the demo page | no data         | `FeedbackPrompt` | none        |
| `<name>`   | `<one line>`                                                       | `<tables, ...>` | `<exports, ...>` | `<modules>` |

## Boundaries and their checks

A barrel file is an index that only re-exports other files. Shared folders have
none: code imports the file it needs (`@/components/ui/<file>`). A module's
`index.ts` is its public API, not a barrel.

| Boundary                                      | Check                                                                                    |
| --------------------------------------------- | ---------------------------------------------------------------------------------------- |
| Other modules only through `@/modules/<name>` | ESLint `no-restricted-imports` and, for `import()`, `no-restricted-syntax`; see below    |
| `lucide-react` only inside the icons folder   | the same rules                                                                           |
| No barrel files in shared folders             | ESLint `no-restricted-syntax` on index files, see below                                  |
| Size and complexity limits                    | ESLint size rules, see below                                                             |
| Design values only from tokens                | `npm run check:ui`, `npm run tokens:check`, and ESLint for a number in an inline `style` |
| No unused files, exports or dependencies      | `npm run deadcode` (knip)                                                                |
| Dependency direction; a module owns its data  | review (skill `independent-review`)                                                      |

The import rule is one list of patterns in `eslint.config.js`: a file inside
another module, by the `@/modules/` alias or by a relative path; `lucide-react`
outside the icons folder; and, in a module, a relative path that leaves it
(checked in the module's folder and up to five folders below it).
`no-restricted-imports` checks import and export declarations against the list,
and `no-restricted-syntax` checks `import()`, which `next/dynamic` uses. The
barrel rule checks the file, not the import: an `index` file anywhere under
`src/` is an error, except `src/modules/<name>/index.ts`.
`eslint.config.test.ts` holds fixtures for each pattern, for `import()` and for
the barrel rule: code that must fail and code that must pass. The size rules are
`max-lines-per-function`, `max-lines`, `complexity`, `max-depth` and
`max-params`, all at error; `docs/coding-standards.md` gives the numbers and how
to split code that hits them. `npm run verify`, which the pre-push hook runs,
covers every check in the table except review.

## Services

The app ships as one unit. Moving a module into a separately deployed service
needs an ADR that names the trigger: a different deploy cadence, a different
scaling need, or isolation (security, failure or compliance). Until then the
module boundary is the seam: a module reached only through its public API can be
moved out later without changing its callers.

## Errors and observability

- Every critical journey (each has a smoke spec in `tests/e2e/`) has error
  tracking and performance measurement in production, with the tools chosen in
  phase 1 (`tech/tech-stack.md`). Budgets: `tech/performance.md`.
- With those tools' environment variables empty, the app sends no telemetry.
- Users see a plain message from the strings file; details go to the server logs
  (`tech/security.md`).

## Change a boundary

Trace a real request and failure through the module map first. Compare two
interface designs against the same callers. Keep implementation details behind
the smallest stable public surface. For an accepted choice use
`tech/decisions/adr-000-template.md`. Record the constraint, options,
consequences, migration, rollback, review trigger and executable fitness check.
Update project-architecture, the module map and dependency tests together.
Preserve history by explicitly superseding earlier decisions. Use
`docs/platforms.md` to replace the web defaults.
