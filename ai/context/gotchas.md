# Gotchas — AI Anti-Pattern Reference

> Common footguns and "gotchas" in this codebase that AI agents frequently get wrong.
> Read before making changes. Update when you discover new gotchas.

---

## Next.js App Router

### ❌ Gotcha: Using `useEffect` for data fetching
**Wrong:**
```tsx
'use client';
export function UserProfile() {
  const [user, setUser] = useState(null);
  useEffect(() => {
    fetch('/api/user').then(r => r.json()).then(setUser);
  }, []);
}
```
**Right:** Use Server Components — call the DB or API directly in the component body.

---

### ❌ Gotcha: Adding `'use client'` to parent layouts unnecessarily
Adding `'use client'` to a layout makes ALL its children client components. Instead, push `'use client'` down to the smallest possible leaf components.

---

### ❌ Gotcha: Accessing request data in Server Components
`headers()`, `cookies()`, `searchParams` opt routes into dynamic rendering. Cache carefully.

---

## TypeScript

### ❌ Gotcha: Using `as` type assertions to silence errors
```ts
// ❌ Hides bugs
const user = data as User;

// ✅ Validate with Zod or narrow properly
const result = UserSchema.safeParse(data);
if (!result.success) throw new Error('Invalid user');
const user = result.data;
```

---

### ❌ Gotcha: Barrel files (index.ts re-exports)
We do NOT use barrel files. Import directly from source files.
```ts
// ❌ Never create index.ts barrel files
// ✅ Always import directly
import { UserCard } from '@/components/user/UserCard';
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
CSS custom properties in `src/styles/globals.css` have dark mode overrides. Always test components in both modes.

---

## Authentication

### ❌ Gotcha: Client-side auth checks as the only guard
```tsx
// ❌ Easily bypassed
if (session?.user?.role === 'admin') {
  return <AdminPanel />;
}
```
Server-side auth checks are REQUIRED. Client-side rendering is only for UX — never for security.

---

## Environment Variables

### ❌ Gotcha: Server-only secrets with NEXT_PUBLIC_ prefix
```
❌ NEXT_PUBLIC_DATABASE_URL  # Exposes DB connection string to browser!
✅ DATABASE_URL              # Server-only
```

### ❌ Gotcha: Expecting process.env in client components
Client components only have access to `NEXT_PUBLIC_*` vars.

---

## Testing

### ❌ Gotcha: Testing implementation details instead of behavior
```tsx
// ❌ Tests internal state
expect(component.state.isOpen).toBe(true);

// ✅ Tests what the user sees
expect(screen.getByRole('dialog')).toBeVisible();
```

---

## Performance

### ❌ Gotcha: Missing `sizes` on Next.js Image
Without `sizes`, Next.js serves 100vw images to all devices. Always set appropriate sizes:
```tsx
<Image sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw" />
```
