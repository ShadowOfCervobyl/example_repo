# Tech stack

The default stack, what is installed, what phase 1 chooses, and how the stack
changes for a landing page or a mobile app. The default is recorded in
[ADR-001](decisions/adr-001-framework-choice.md) (Next.js App Router, React,
TypeScript) and [ADR-002](decisions/adr-002-styling-approach.md) (Tailwind CSS
v4 on generated tokens). A different stack replaces it through a new ADR that
supersedes them. Exact versions: `package.json`.

## Installed

| Area                     | Packages                                                                        | Details                             |
| ------------------------ | ------------------------------------------------------------------------------- | ----------------------------------- |
| Framework                | Next.js 15 (App Router), React 19, TypeScript 5 (strict)                        | ADR-001                             |
| Styling                  | Tailwind CSS 4 with `@tailwindcss/postcss`, on tokens from `design/tokens/`     | ADR-002, `design/design-system.md`  |
| Icons                    | `lucide-react`, used only through the icon registry                             | `design/components.md`              |
| Unit and component tests | Vitest 4 with V8 coverage, Testing Library, jsdom                               | `docs/testing.md`                   |
| E2E and accessibility    | Playwright with `@axe-core/playwright`                                          | the same, `design/accessibility.md` |
| Lint and format          | ESLint 10 (typescript-eslint, Next, React Hooks, JSX accessibility), Prettier 3 | `docs/coding-standards.md`          |
| Git hooks                | Husky, lint-staged                                                              | `docs/git-and-ci.md`                |
| Dead code                | knip                                                                            | `tech/architecture.md`              |
| Secret scan              | gitleaks, a command-line tool installed outside npm                             | `tech/security.md`                  |
| Runtime                  | Node 24 (`.nvmrc`), npm 11                                                      | `infra/README.md`                   |

A major version changes only through an ADR; Dependabot skips major npm updates
(`tech/security.md`).

## Chosen in phase 1

Each choice is an ADR in `tech/decisions/`. Each new package needs the user's
approval first (see Adding a package).

| Concern                       | Today                                                   | Rules for the choice                            |
| ----------------------------- | ------------------------------------------------------- | ----------------------------------------------- |
| Database and ORM              | none                                                    | `tech/data-model.md`                            |
| Auth                          | none                                                    | `tech/security.md`                              |
| Hosting                       | none; the deploy step in the workflows is a placeholder | `infra/README.md`                               |
| Error tracking and monitoring | none                                                    | `tech/architecture.md`, `tech/performance.md`   |
| Product analytics provider    | typed events and a provider that sends nothing          | `docs/analytics.md`                             |
| Email sending                 | templates built from the tokens; no sender              | `infra/README.md` (staging sends no real email) |
| Input validation library      | none; checks are written by hand                        | `tech/security.md`                              |
| Component kit (optional)      | none; the app's own shared components                   | `design/components.md`                          |
| Dark mode (optional)          | one light theme                                         | `design/design-system.md`                       |
| Client state or data fetching | React state and Server Components                       | add a library only with an ADR                  |

## Swap table

| Project type          | Stack                                                                                              |
| --------------------- | -------------------------------------------------------------------------------------------------- |
| Web app, full product | the default, unchanged                                                                             |
| Landing page          | the default, usually without database or auth; pages prerendered and checked against `tech/seo.md` |
| Mobile app            | React Native with Expo, through an ADR that supersedes ADR-001 and ADR-002 (see below)             |

## Mobile app

The ADR that brings in React Native with Expo says where the app lives (in place
of the web app, or beside it as an npm workspace) and which tool runs the
critical journeys on a device. What carries over:

- Tokens: import `tokens` from the generated `src/styles/tokens.ts`. Colours are
  hex strings and work as they are. Lengths are strings in px (`"16px"`), and
  React Native takes unitless numbers, so convert them with `parseFloat`.
  Durations (`"200ms"`) become milliseconds the same way. Line heights are
  multipliers, and React Native wants points, so multiply by the font size.
  Easing values are cubic Bézier arrays for `Easing.bezier`.
- Copy: `src/content/strings.ts` is plain TypeScript and is imported unchanged;
  `npm run check:ui` keeps checking it for banned phrases.
- Analytics: the event types and the consent gate are plain TypeScript; the app
  plugs a mobile provider into the same interface.
- Icons: keep the registry; the icon set's React Native package is a new
  dependency.
- Checks: unit tests, `check:ui`, `tokens:check`, knip and `check:docs` still
  apply; Playwright and Lighthouse do not.

## Adding a package

1. Check whether the platform or an installed package already does the job.
2. Ask the user, after the registry check in `docs/guardrails.md`.
3. Install it and add it to the Installed table; write an ADR when it fills a
   phase-1 row or changes the stack.
