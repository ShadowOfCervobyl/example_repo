# Naming Conventions — Master Reference

> **The single source of truth for all naming decisions across this project.**
> AI tools read this via `CLAUDE.md`. All team members must follow these rules.
> When in doubt, check here first.

---

## Table of Contents

1. [Files & Folders](#files--folders)
2. [Code — Variables & Functions](#code--variables--functions)
3. [Code — Types & Interfaces](#code--types--interfaces)
4. [Components](#components)
5. [Constants & Environment Variables](#constants--environment-variables)
6. [API & Routes](#api--routes)
7. [Database](#database)
8. [Git — Branches & Commits](#git--branches--commits)
9. [IDs & References](#ids--references)
10. [Tests](#tests)

---

## Files & Folders

| Context                | Convention                      | Example                                     |
| ---------------------- | ------------------------------- | ------------------------------------------- |
| All folders            | `kebab-case`                    | `user-auth/`, `02-design/`                  |
| All markdown docs      | `kebab-case.md`                 | `design-system.md`, `open-questions.md`     |
| Config files           | `kebab-case` or tool convention | `.env.example`, `tailwind.config.ts`        |
| Cursor rules           | `kebab-case.mdc`                | `naming-conventions.mdc`                    |
| GitHub workflows       | `kebab-case.yml`                | `cd-staging.yml`                            |
| Source files (general) | `kebab-case.ts`                 | `auth-service.ts`, `format-date.ts`         |
| React components       | `PascalCase.tsx`                | `UserCard.tsx`, `AuthModal.tsx`             |
| React hooks            | `use-kebab-case.ts`             | `use-auth.ts`, `use-form-state.ts`          |
| Test files             | `[name].test.ts`                | `auth-service.test.ts`, `UserCard.test.tsx` |
| Story files            | `[Name].stories.tsx`            | `UserCard.stories.tsx`                      |
| Type definition files  | `kebab-case.types.ts`           | `user.types.ts`                             |
| Constants files        | `kebab-case.constants.ts`       | `api-routes.constants.ts`                   |

### Rules

- ✅ Use `kebab-case` for everything unless a specific rule says otherwise
- ✅ Descriptive names — names should tell you what the file contains
- ❌ No spaces in filenames — use hyphens
- ❌ No uppercase in folder names
- ❌ No abbreviations unless universally understood (e.g. `api`, `ui`, `id`)

---

## Code — Variables & Functions

| Context           | Convention                          | Example                               |
| ----------------- | ----------------------------------- | ------------------------------------- |
| Variables         | `camelCase`                         | `userName`, `isLoggedIn`              |
| Functions         | `camelCase`                         | `getUserById()`, `formatCurrency()`   |
| Async functions   | `camelCase` (describe action)       | `fetchUserData()`, `sendEmail()`      |
| Boolean variables | `is`, `has`, `can`, `should` prefix | `isLoading`, `hasAccess`, `canDelete` |
| Event handlers    | `handle` prefix                     | `handleSubmit()`, `handleClose()`     |
| Callback props    | `on` prefix                         | `onSubmit`, `onChange`, `onClose`     |
| Private methods   | `_camelCase` (if lang supports)     | `_validateToken()`                    |

### Rules

- ✅ Be descriptive — `getUserById` over `getUser`
- ✅ Verbs for functions — `createUser`, `deleteRecord`, `formatDate`
- ✅ Nouns for variables — `userId`, `currentUser`, `errorMessage`
- ❌ No single-letter names except loop counters (`i`, `j`, `k`)
- ❌ No opaque abbreviations — use well-known short forms (`auth`, `config`,
  `err`, `id`, `url`, `api`) but never invent obscure ones (`usr`, `psswd`,
  `val`)

---

## Code — Types & Interfaces

| Context             | Convention                           | Example                         |
| ------------------- | ------------------------------------ | ------------------------------- |
| Types               | `PascalCase`                         | `UserProfile`, `ApiResponse`    |
| Interfaces          | `PascalCase`                         | `UserRepository`, `AuthService` |
| Enums               | `PascalCase`                         | `UserRole`, `OrderStatus`       |
| Enum values         | `SCREAMING_SNAKE_CASE`               | `UserRole.SUPER_ADMIN`          |
| Generic type params | Single capital letter or descriptive | `T`, `TData`, `TError`          |

---

## Components

| Context              | Convention              | Example                           |
| -------------------- | ----------------------- | --------------------------------- |
| Component name       | `PascalCase`            | `UserCard`, `AuthModal`           |
| Component file       | `PascalCase.tsx`        | `UserCard.tsx`                    |
| Component props type | `[Name]Props`           | `UserCardProps`                   |
| Component folder     | `kebab-case/`           | `user-card/`                      |
| Imports              | Direct from source file | `@/components/user-card/UserCard` |

**No barrel `index.ts` re-exports** — import components directly from their
`PascalCase.tsx` file. See `AGENTS.md` and `docs/development-plan.md` §8.

### Component Folder Pattern (for complex components)

```
user-card/
├── UserCard.tsx           # Main component (named export)
├── UserCard.test.tsx      # Tests
├── UserCard.stories.tsx   # Storybook (optional)
└── user-card.types.ts     # Types
```

---

## Constants & Environment Variables

| Context               | Convention             | Example                                |
| --------------------- | ---------------------- | -------------------------------------- |
| Environment variables | `SCREAMING_SNAKE_CASE` | `DATABASE_URL`, `NEXT_PUBLIC_API_URL`  |
| Constants (code)      | `SCREAMING_SNAKE_CASE` | `MAX_RETRY_COUNT`, `DEFAULT_PAGE_SIZE` |
| Config objects        | `camelCase`            | `authConfig`, `apiConfig`              |

### Environment Variable Prefixes (Next.js)

- `NEXT_PUBLIC_` — exposed to browser
- No prefix — server-side only (secrets)

---

## API & Routes

| Context        | Convention                   | Example                                 |
| -------------- | ---------------------------- | --------------------------------------- |
| REST endpoints | `kebab-case`, plural nouns   | `/api/users`, `/api/user-profiles`      |
| Route params   | `kebab-case` or `:camelCase` | `/api/users/:userId`                    |
| Query params   | `camelCase`                  | `?pageSize=10&sortBy=createdAt`         |
| HTTP methods   | Uppercase                    | `GET`, `POST`, `PUT`, `PATCH`, `DELETE` |

### REST Conventions

```
GET    /api/users           → list users
POST   /api/users           → create user
GET    /api/users/:id       → get user by ID
PUT    /api/users/:id       → replace user
PATCH  /api/users/:id       → update user fields
DELETE /api/users/:id       → delete user
```

---

## CSS Design Tokens

| Context               | Convention                        | Example                                                 |
| --------------------- | --------------------------------- | ------------------------------------------------------- |
| CSS custom properties | `--token-[category]-[sub]-[name]` | `--token-color-brand-default`                           |
| Color tokens          | `--token-color-[role]-[variant]`  | `--token-color-bg-subtle`, `--token-color-fg-muted`     |
| Spacing tokens        | `--token-space-[context]-[size]`  | `--token-space-component-md`, `--token-space-layout-lg` |
| Radius tokens         | `--token-radius-[size]`           | `--token-radius-md`, `--token-radius-lg`                |
| Motion tokens         | `--token-duration-[speed]`        | `--token-duration-fast`, `--token-duration-base`        |
| Custom CSS classes    | BEM: `block__element--modifier`   | `.card__title--truncated`                               |

Full token reference: `design/tokens/README.md` · Token values:
`design/tokens/tokens.json`

---

## Database

| Context         | Convention                   | Example                                 |
| --------------- | ---------------------------- | --------------------------------------- |
| Table names     | `snake_case`, plural         | `users`, `user_profiles`, `order_items` |
| Column names    | `snake_case`                 | `created_at`, `user_id`, `is_active`    |
| Primary keys    | `id`                         | `id UUID PRIMARY KEY`                   |
| Foreign keys    | `[table_singular]_id`        | `user_id`, `order_id`                   |
| Junction tables | `[table1]_[table2]`          | `users_roles`                           |
| Indexes         | `idx_[table]_[column]`       | `idx_users_email`                       |
| Migrations      | `YYYY-MM-DD-NNN-description` | `YYYY-MM-DD-001-add-users-table`        |

---

## Git — Branches & Commits

### Branches

| Type     | Pattern                    | Example                         |
| -------- | -------------------------- | ------------------------------- |
| Feature  | `feat/FEAT-NNN-kebab-name` | `feat/FEAT-012-user-auth`       |
| Bug fix  | `fix/FIX-NNN-kebab-name`   | `fix/FIX-007-login-redirect`    |
| Chore    | `chore/kebab-name`         | `chore/upgrade-dependencies`    |
| Docs     | `docs/kebab-name`          | `docs/update-api-reference`     |
| Refactor | `refactor/kebab-name`      | `refactor/extract-auth-service` |

### Commits (Conventional Commits)

```
<type>(<scope>): <imperative short summary>
```

**Types:** `feat`, `fix`, `docs`, `style`, `refactor`, `test`, `chore`, `perf`,
`ci`

```bash
# Good
feat(auth): add Google OAuth login
fix(dashboard): correct revenue calculation for zero values
test(auth): add token refresh unit tests
chore(deps): upgrade to Next.js 15.2

# Bad
"fixing stuff"
"WIP"
"updates"
```

---

## IDs & References

| Context                | Convention | Example                              |
| ---------------------- | ---------- | ------------------------------------ |
| Feature IDs            | `FEAT-NNN` | `FEAT-001`, `FEAT-023`               |
| Task IDs               | `TASK-NNN` | `TASK-001` (scoped within a feature) |
| Bug IDs                | `FIX-NNN`  | `FIX-001`                            |
| Architecture Decisions | `ADR-NNN`  | `ADR-001`                            |
| Migrations             | `MIG-NNN`  | `MIG-001`                            |

---

## Tests

| Context            | Convention                            | Example                                      |
| ------------------ | ------------------------------------- | -------------------------------------------- |
| Test files         | `[file-under-test].test.ts`           | `auth-service.test.ts`                       |
| Test suites        | `describe('[Unit name]')`             | `describe('AuthService')`                    |
| Unit tests         | `it('should [do the thing]')`         | `it('should return null for invalid token')` |
| Integration tests  | `it('[action] [context]')`            | `it('creates a user and returns 201')`       |
| E2E tests          | `[flow-name].spec.ts` in `tests/e2e/` | `user-auth.spec.ts`                          |
| Test data builders | `build[Entity]`                       | `buildUser()`, `buildOrder()`                |
| Mock files         | `__mocks__/[file].ts`                 | `__mocks__/auth-service.ts`                  |

---

_See CONTRIBUTING.md for enforcement policy_
