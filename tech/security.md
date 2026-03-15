# Security Principles

> Security is a human-owned responsibility. AI agents must NOT modify auth, payment, or session logic without explicit human review.
> Reference this document before writing any auth, API, or data handling code.

---

## Core Security Posture

1. **Treat AI-generated code as unreviewed junior code.** Always audit before shipping.
2. **Defense in depth.** Multiple layers of security — don't rely on any single control.
3. **Least privilege.** Users, services, and AI agents get only the permissions they need.
4. **Fail secure.** On error, default to denying access rather than allowing it.

---

## Authentication & Authorization

### Rules
- Session auth lives in **middleware.ts only** — do not add auth checks in individual components
- Never trust client-supplied user IDs — always derive user identity from session
- Admin routes must use role-based middleware guards — no client-side admin checks
- OAuth tokens: never log, never store in client state
- JWT secrets: minimum 256-bit entropy, rotated on suspected compromise

### Session Configuration
```ts
// Auth.js session config — reference only
{
  strategy: 'database',   // Store sessions in DB, not stateless JWT
  maxAge: 30 * 24 * 60 * 60,  // 30 days max
  updateAge: 24 * 60 * 60,     // Refresh every 24 hours
}
```

---

## Environment Variables & Secrets

- **All secrets** in `.env.local` (gitignored) — never hardcoded
- **Client-side vars:** must be prefixed `NEXT_PUBLIC_` — never put secrets here
- **Production rotation:** rotate secrets via Vercel dashboard, not in code
- **Secret scanning:** install GitHub secret scanning — alert on accidental commit
- See `.env.example` for the full list of required variables

---

## Input Validation & Sanitization

- **All user input** must be validated on the server, not just the client
- Use **Zod** for schema validation of API inputs, form data, and environment variables
- **SQL:** Use Drizzle prepared statements — parameterized queries only. No string interpolation.
- **XSS:** React escapes JSX by default — never use `dangerouslySetInnerHTML` without sanitizing with `DOMPurify`
- **File uploads:** validate MIME type, file size, and content — never trust file extension alone

---

## AI-Generated Code Security Checklist

Before shipping any AI-generated code, check:

- [ ] **No hardcoded secrets** — search for API keys, tokens, passwords in generated code
- [ ] **No eval() or dynamic code execution** unless explicitly required and sandboxed
- [ ] **No unvalidated user input** reaching database queries, file paths, or shell commands
- [ ] **No CORS misconfigurations** in API routes
- [ ] **Auth guards present** on all protected API routes
- [ ] **Error messages don't leak** internal info (stack traces, DB errors) to clients
- [ ] **Rate limiting** on all user-facing API endpoints
- [ ] **Dependencies are needed** — AI sometimes adds unused packages that expand attack surface

---

## Dependency Security

```bash
# Run monthly and before every release
npm audit
npm audit fix

# Check for outdated packages
npm outdated
```

- Lock file committed to Git (`package-lock.json`)
- Dependabot enabled in `.github/dependabot.yml`
- Review all AI-suggested new dependencies before `npm install`

---

## API Security

Every API route must:
1. Authenticate the request (check session/token)
2. Authorize the action (check user has permission for this resource)
3. Validate input with Zod
4. Handle errors gracefully (no stack traces to clients)
5. Return appropriate HTTP status codes

```ts
// Pattern for protected API routes
import { auth } from '@/auth';
import { z } from 'zod';

const inputSchema = z.object({ /* ... */ });

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = inputSchema.safeParse(await req.json());
  if (!body.success) {
    return Response.json({ error: 'Invalid input' }, { status: 400 });
  }

  // ... handler logic
}
```
