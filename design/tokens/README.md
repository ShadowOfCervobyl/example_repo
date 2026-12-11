# Design tokens

The JSON files in this folder are the only source of design values. What each
token is for, and how to use it, is in [design-system.md](../design-system.md);
this file describes the format, the names the build writes and the checks.

## Format

- A token is an object with `$value` and `$type`. Any other object is a group. A
  group's `$type` applies to every token inside it.
- Other keys that start with `$` (`$description`, `$schema`, `$metadata`) are
  notes; the build skips them.
- The build reads every `*.json` file in this folder and its subfolders. A token
  path must be unique across all of them.
- Tiers, the first key of a path: `primitive` holds raw scales, `semantic` holds
  roles, `component` holds values one component needs for itself.
- A value can reference another token of the same type:
  `"{primitive.color.brand.600}"`. Semantic and component colours must be
  references.

| `$type`       | `$value`                                                    |
| ------------- | ----------------------------------------------------------- |
| `color`       | hex: `#rgb`, `#rgba`, `#rrggbb` or `#rrggbbaa`              |
| `dimension`   | a number with `px`, `rem`, `em` or `%`                      |
| `duration`    | a number with `ms` or `s`                                   |
| `number`      | a JSON number, such as a line height                        |
| `fontWeight`  | 1 to 1000, or a DTCG keyword such as `semi-bold`            |
| `fontFamily`  | a font name, or a list of names (fallbacks after the first) |
| `cubicBezier` | `[x1, y1, x2, y2]`, with x1 and x2 from 0 to 1              |

Composite types (`shadow`, `border`, `transition`, `typography`, `gradient`,
`strokeStyle`) stop the build. Split the value into simple tokens, or teach
`scripts/build-tokens.mjs` the type, with a test, before using one.

The format is today's `$value`/`$type` JSON, not strict DTCG 2025.10. Move to
the strict format only when a tool needs it.

## Names

`npm run tokens:build` writes each token twice: as a CSS variable in
`src/styles/tokens.css`, inside one Tailwind v4 `@theme` block, and as a value
in `src/styles/tokens.ts`.

- CSS: the tier is dropped, the first group becomes a Tailwind namespace, and
  the rest of the path is joined in kebab-case. `semantic.color.brand.default`
  becomes `--color-brand-default`; `primitive.easing.inOut` becomes
  `--ease-in-out`.
- A reference becomes `var()` of the token it names, so a semantic token follows
  its primitive.
- TypeScript keeps the full path and the resolved value:
  `tokens.semantic.color.brand.default`.
- Two tokens that would get the same CSS name stop the build.

| Group           | CSS variable           | Tailwind classes                                    |
| --------------- | ---------------------- | --------------------------------------------------- |
| `color`         | `--color-<name>`       | `bg-<name>`, `text-<name>`, `border-<name>`         |
| `space`         | `--spacing-<name>`     | `p-<name>`, `m-<name>`, `gap-<name>`, `size-<name>` |
| `radius`        | `--radius-<name>`      | `rounded-<name>`                                    |
| `fontSize`      | `--text-<name>`        | `text-<name>`                                       |
| `fontWeight`    | `--font-weight-<name>` | `font-<name>`                                       |
| `fontFamily`    | `--font-<name>`        | `font-<name>`                                       |
| `lineHeight`    | `--leading-<name>`     | `leading-<name>`                                    |
| `letterSpacing` | `--tracking-<name>`    | `tracking-<name>`                                   |
| `shadow`        | `--shadow-<name>`      | `shadow-<name>`                                     |
| `easing`        | `--ease-<name>`        | `ease-<name>`                                       |
| `duration`      | `--duration-<name>`    | `duration-(--duration-<name>)`                      |
| any other group | `--<group>-<name>`     | none; use `var(--<group>-<name>)`                   |

## Checks

- `npm run tokens:build` checks every file first. On any finding it writes
  nothing and prints the file, the rule, what is wrong and how to fix it.
- `npm run tokens:check` builds in memory and fails when a generated file is
  missing or differs from the JSON. `npm run verify` runs it, so the pre-push
  hook catches a JSON change committed without its generated files.

| Rule              | Meaning                                                                              |
| ----------------- | ------------------------------------------------------------------------------------ |
| `token-json`      | a file is not JSON, or the folder has no token files                                 |
| `token-type`      | a token has no `$type`, an unknown one or a composite one                            |
| `token-value`     | a value is missing or does not fit its type, or a semantic colour is not a reference |
| `token-reference` | a reference names nothing, a group, another type, or closes a cycle                  |
| `token-name`      | a path is defined twice, or two tokens get the same CSS name                         |
| `tokens-drift`    | `tokens:check` only: a generated file is missing or out of date                      |

## Design tools

A design tool may import these files if it reads `$value`/`$type` JSON. The JSON
stays the source: a change made in a tool comes back as an edit to the JSON,
then `npm run tokens:build`, in one commit with the generated files. The steps
for designing with any tool are in [design-workflow.md](../design-workflow.md).
