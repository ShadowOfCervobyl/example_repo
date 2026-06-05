# Gotchas — AI Anti-Pattern Reference

> Common footguns and "gotchas" in this codebase that AI agents frequently get
> wrong. Read before making changes. Update when you discover new gotchas.

---

## Next.js App Router

### ❌ Gotcha: Using `useEffect` for data fetching

**Wrong:**

```tsx
"use client";
export function UserProfile() {
  const [user, setUser] = useState(null);
  useEffect(() => {
    fetch("/api/user")
      .then((r) => r.json())
      .then(setUser);
  }, []);
}
```

**Right:** Use Server Components — call the DB or API directly in the component
body.

---

### ❌ Gotcha: Adding `'use client'` to parent layouts unnecessarily

Adding `'use client'` to a layout makes ALL its children client components.
Instead, push `'use client'` down to the smallest possible leaf components.

---

### ❌ Gotcha: Accessing request data in Server Components

`headers()`, `cookies()`, `searchParams` opt routes into dynamic rendering.
Cache carefully.

---

## TypeScript

### ❌ Gotcha: Using `as` type assertions to silence errors

```ts
// ❌ Hides bugs
const user = data as User;

// ✅ Validate with Zod or narrow properly
const result = UserSchema.safeParse(data);
if (!result.success) throw new Error("Invalid user");
const user = result.data;
```

---

### ❌ Gotcha: Barrel files (index.ts re-exports)

We do NOT use barrel files. Import directly from source files.

```ts
// ❌ Never create index.ts barrel files
// ✅ Always import directly
import { UserCard } from "@/components/user/UserCard";
```

---

## Design & Styling

### ❌ Gotcha: Tailwind arbitrary color values

```tsx
// ❌ Hard-coded color
<div className="bg-[#2563eb]" />
// ✅ Use design token variable
<div style={{ backgroundColor: 'var(--token-color-brand-default)' }} />
// or with Tailwind token mapping
<div className="bg-brand-default" />
```

---

### ❌ Gotcha: Forgetting dark mode

CSS custom properties in `src/styles/globals.css` have dark mode overrides.
Always test components in both modes.

---

## Authentication

### ❌ Gotcha: Client-side auth checks as the only guard

```tsx
// ❌ Easily bypassed
if (session?.user?.role === "admin") {
  return <AdminPanel />;
}
```

Server-side auth checks are REQUIRED. Client-side rendering is only for UX —
never for security.

---

## Environment Variables

### ❌ Gotcha: Server-only secrets with NEXT*PUBLIC* prefix

```
❌ NEXT_PUBLIC_DATABASE_URL  # Exposes DB connection string to browser!
✅ DATABASE_URL              # Server-only
```

### ❌ Gotcha: Expecting process.env in client components

Client components only have access to `NEXT_PUBLIC_*` vars.

---

## Git hooks and local CI

### ❌ Gotcha: Expecting pre-commit to run the full `ci:push` suite

Pre-commit is **Tier 1 only**: `lint-staged` + `typecheck` (~5–15s).
**`npm run ci:push` mirrors GitHub Actions** (gitleaks, audit, format, lint,
typecheck, tokens, coverage, integration, deadcode, a11y, build) and runs on
pre-push. Only **full** E2E, docs-gate, and Lighthouse are remote-only. See
`docs/development-plan.md` §9.

### ❌ Gotcha: Assuming `ci:pr` adds checks beyond pre-push

`ci:pr` equals `ci:push` + smoke E2E — the same as the pre-push hook. Use it to
verify before opening a PR without pushing.

---

## Testing

### ❌ Gotcha: Testing implementation details instead of behavior

```tsx
// ❌ Tests internal state
expect(component.state.isOpen).toBe(true);

// ✅ Tests what the user sees
expect(screen.getByRole("dialog")).toBeVisible();
```

---

## Performance

### ❌ Gotcha: Missing `sizes` on Next.js Image

Without `sizes`, Next.js serves 100vw images to all devices. Always set
appropriate sizes:

```tsx
<Image sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw" />
```

---

## AI agents

### ❌ Gotcha: Loading the entire repo into context

**Wrong:** Reading every file under `src/` or pasting full directories into
chat.

**Right:** `docs/development-plan.md` §11 — skills-first, then `grep` + targeted
`read`. Progressive loading per `AGENTS.md` § Context Loading.

---

### ❌ Gotcha: Confusing token efficiency with design tokens

**Token efficiency** = LLM context discipline. **Design tokens** = `--token-*`
CSS variables from `design/tokens/tokens.json`.
