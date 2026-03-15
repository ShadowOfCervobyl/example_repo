# Naming Conventions — Complete Reference

> The authoritative source for all naming decisions in this project.
> AI agents: load this file when writing any new code to ensure consistency.

---

## Files & Directories

| Type | Convention | Example |
|------|-----------|---------|
| React components | PascalCase | `UserCard.tsx` |
| Hooks | `use` + PascalCase | `useAuthSession.ts` |
| Utilities | camelCase | `formatDate.ts`, `parseQuery.ts` |
| Types | camelCase + `.types.ts` suffix | `user.types.ts` (if not in `index.ts`) |
| Test files | Same name + `.test.ts(x)` | `UserCard.test.tsx` |
| E2E test files | kebab-case + `.spec.ts` | `user-onboarding.spec.ts` |
| Config files | kebab-case | `app.config.ts`, `tailwind.config.ts` |
| Style files | kebab-case | `globals.css`, `variables.css` |
| Route directories | kebab-case | `/user-profile/[userId]/` |

---

## React Components

```tsx
// ✅ Named export — ALWAYS (never default export)
export function UserCard({ name, role }: UserCardProps) {}

// ✅ Props type: ComponentName + Props
type UserCardProps = {
  name: string;
  role: UserRole;
  className?: string;  // always allow className for composition
};

// ✅ data-testid: kebab-case matching component name
<div data-testid="user-card">
```

---

## TypeScript

```ts
// ✅ Types: PascalCase, no I prefix
type UserProfile = { ... }
type ApiResponse<T> = { ... }

// ✅ Enums as const (not TypeScript enum)
const USER_ROLES = ['user', 'admin'] as const;
type UserRole = typeof USER_ROLES[number];

// ✅ Constants: SCREAMING_SNAKE_CASE
const MAX_UPLOAD_SIZE = 10 * 1024 * 1024;

// ✅ Boolean vars: starts with is/has/can/should
const isLoading = true;
const hasPermission = false;
const canEdit = user.role === 'admin';
```

---

## CSS / Design Tokens

```css
/* CSS custom properties: --token-[category]-[sub]-[name] */
--token-color-brand-default
--token-color-bg-subtle
--token-space-component-md
--token-radius-lg
--token-duration-fast

/* CSS class names (BEM for custom classes): */
.component-name {}
.component-name__element {}
.component-name--modifier {}
```

---

## API & Routes

```
# REST endpoints: kebab-case, plural nouns
GET    /api/users
GET    /api/users/:id
POST   /api/users
PUT    /api/users/:id
DELETE /api/users/:id

# Next.js App Router files
app/users/page.tsx
app/users/[userId]/page.tsx
app/users/[userId]/loading.tsx
app/users/[userId]/error.tsx

# Route groups (no URL impact)
app/(auth)/login/page.tsx
app/(dashboard)/settings/page.tsx
```

---

## Git

```bash
# Branches
feat/feature-name
fix/bug-description
refactor/what-changed
docs/what-was-documented
chore/what-was-maintained

# Commits (Conventional Commits)
feat: add user profile page
fix: resolve auth redirect loop
refactor: extract validation to lib/validate.ts
docs: update CLAUDE.md with new conventions
test: add unit tests for formatDate utility
chore: update dependencies
ai: [optional] generated component via Claude Code
```

---

## Environment Variables

```bash
# Public (client-accessible):
NEXT_PUBLIC_APP_URL
NEXT_PUBLIC_FEATURE_NAME

# Server-only (no NEXT_PUBLIC_ prefix):
DATABASE_URL
NEXTAUTH_SECRET
API_SECRET_KEY

# Convention: SCREAMING_SNAKE_CASE, grouped by service
# Format: [SERVICE]_[PROPERTY]
RESEND_API_KEY
STRIPE_SECRET_KEY
POSTHOG_API_KEY
```

---

## Event Names (Analytics)

```
# Format: [entity]_[verb]_[object]
# Lowercase, underscores

user_signed_up
user_signed_in
project_created
project_deleted
feature_enabled
onboarding_step_completed
subscription_started
subscription_cancelled
```
