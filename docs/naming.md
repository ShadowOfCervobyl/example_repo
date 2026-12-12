# Naming

How to name files, code, data and records. Where a check enforces a name, the
table says which one; review catches the rest. Where code goes:
`tech/architecture.md`. How code is written:
[coding-standards.md](coding-standards.md).

## Files and folders

| What                    | Name                                                                 | Example                              | Check                |
| ----------------------- | -------------------------------------------------------------------- | ------------------------------------ | -------------------- |
| Folders                 | kebab-case                                                           | `user-profile/`                      | review               |
| Docs in the doc folders | `kebab-case.md`, or `README.md`                                      | `voice-and-tone.md`                  | `npm run check:docs` |
| Source files            | `kebab-case.ts`                                                      | `format-date.ts`                     | review               |
| React components        | `PascalCase.tsx`, named after the component                          | `PriceTag.tsx`                       | review               |
| Hooks                   | `use-<name>.ts`, exporting `use<Name>`                               | `use-media-query.ts`                 | review               |
| Type-only files         | `<name>.types.ts`                                                    | `shared.types.ts`                    | review               |
| Module folders          | `src/modules/<name>/`, kebab-case                                    | `checkout/`, `user-accounts/`        | review               |
| Route segments          | kebab-case; Next.js fixes the file names                             | `page.tsx`, `layout.tsx`, `route.ts` | review               |
| Repository scripts      | `scripts/<name>.mjs`, kebab-case                                     | `check-docs.mjs`                     | review               |
| Skills                  | `.agents/skills/<name>/SKILL.md`; the `name` field equals the folder | `.agents/skills/tdd/SKILL.md`        | `npm run check:docs` |
| Unit tests              | `<file>.test.ts` or `.tsx`, next to the file                         | `format-date.test.ts`                | Vitest `include`     |
| Integration tests       | `tests/integration/<name>.integration.test.ts` or `.tsx`             | `order-access.integration.test.ts`   | Vitest `include`     |
| End-to-end specs        | `tests/e2e/<journey>.spec.ts`                                        | `sign-up.spec.ts`                    | Playwright `testDir` |

The doc folders are `docs/`, `product/`, `design/`, `tech/` and `infra/`. A
second test file for the edge cases of one file may be `<file>.edge.test.ts`, as
in `scripts/`.

## Code

| What                          | Name                                       | Example                               |
| ----------------------------- | ------------------------------------------ | ------------------------------------- |
| Variables                     | camelCase noun                             | `orderTotal`, `currentUser`           |
| Functions                     | camelCase, starting with a verb            | `createInvoice()`, `formatDate()`     |
| Booleans                      | `is`, `has`, `can` or `should` prefix      | `isLoading`, `hasAccess`, `canDelete` |
| Event handlers                | `handle<Event>`                            | `handleSubmit`                        |
| Callback props                | `on<Event>`                                | `onSubmit`, `onClose`                 |
| Components                    | PascalCase noun                            | `PriceTag`                            |
| Component props               | `<Component>Props`                         | `PriceTagProps`                       |
| Types and interfaces          | PascalCase, no `I` prefix                  | `UserProfile`, not `IUserProfile`     |
| Enums                         | PascalCase; members in SCREAMING_SNAKE     | `OrderStatus.PAID`                    |
| Generic parameters            | `T`, or `T` plus a word                    | `TData`, `TError`                     |
| Module-level constants        | SCREAMING_SNAKE                            | `MAX_RETRY_COUNT`                     |
| Config objects                | camelCase                                  | `authConfig`                          |
| Environment variables         | SCREAMING_SNAKE                            | `DATABASE_URL`                        |
| Variables the browser may see | `NEXT_PUBLIC_` prefix                      | `NEXT_PUBLIC_APP_URL`                 |
| Test ids                      | kebab-case, the fallback when no role fits | `data-testid="order-total"`           |

- Name things for what they hold or do: `invoiceDueDate`, not `date2`. Never
  `data`, `info`, `temp` or `item` as a whole name.
- Use only well-known short forms (`id`, `url`, `api`, `auth`, `config`); never
  invent one (`usr`, `val`, `psswd`).
- Single letters only for loop indexes (`i`, `j`).
- A secret never goes in a `NEXT_PUBLIC_` variable; new and renamed variables
  need the user's approval (`tech/security.md`, Secret env files).

## API

- Route paths: lowercase, kebab-case, plural nouns: `/api/invoices`,
  `/api/user-profiles`. A dynamic segment is a folder named in camelCase inside
  square brackets, such as `[invoiceId]`.
- Query parameters: camelCase, such as `?pageSize=20`.
- Server actions: a verb and a noun in camelCase, such as `createInvoice`,
  exported from the module's `index.ts`.
- JSON field names and error codes: `tech/api-spec.md` (Conventions, Error
  codes).

## Database

This section is the only place for database names; `tech/data-model.md` uses
them.

| What         | Name                                   | Example                    |
| ------------ | -------------------------------------- | -------------------------- |
| Tables       | snake_case, plural                     | `users`, `order_items`     |
| Columns      | snake_case                             | `email`, `unit_price`      |
| Primary key  | `id`                                   | `id`                       |
| Foreign keys | `<table_singular>_id`                  | `user_id`, `order_id`      |
| Booleans     | `is_` or `has_` prefix                 | `is_active`                |
| Timestamps   | `<event>_at`, stored in UTC            | `created_at`, `deleted_at` |
| Join tables  | both table names                       | `users_roles`              |
| Indexes      | `idx_<table>_<column>`                 | `idx_users_email`          |
| Migrations   | a kebab-case description of the change | `add-users-table`          |

The ORM is a phase-1 choice (`tech/tech-stack.md`); a migration file keeps the
number or timestamp its tool writes in front of the description.

## Records and IDs

| Record                | ID          | File                                    |
| --------------------- | ----------- | --------------------------------------- |
| User story            | `US-<nnn>`  | a section of `product/user-stories.md`  |
| Architecture decision | `ADR-<nnn>` | `tech/decisions/adr-<nnn>-<slug>.md`    |
| Product decision      | `PDL-<nnn>` | `product/decisions/pdl-<nnn>-<slug>.md` |
| Plan                  | `<nnnn>`    | `docs/plans/<nnnn>-<slug>.md`           |

Numbers have leading zeros and are never reused; the slug is a few kebab-case
words. The templates are `adr-000-template.md` and `pdl-000-template.md` in
those folders.

## Elsewhere

- Analytics events and their properties: [analytics.md](analytics.md).
- Design token names, in CSS and TypeScript: `design/tokens/README.md` (Names).
- Branches and commit messages: `docs/workflow.md` (Branches, Commits); the
  commit-msg hook checks the commit format.
- Test names: `describe` takes the name of the unit; `it` says what it does, in
  the present tense, with the condition when there is one, such as
  `it("rejects an expired code")`. Test data builders are `build<Entity>()`,
  such as `buildUser()`.
