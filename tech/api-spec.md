# API spec

The contract for the app's HTTP endpoints and server actions: paths, input,
output, errors and limits. Phase 1 adds the first entries; after that, update
this file in the change that adds or changes an endpoint. A change to a contract
that something outside the app calls needs the user's approval
(`docs/guardrails.md`).

## Where endpoints live

- Route handlers: `src/app/api/<path>/route.ts`. Use one when something outside
  the app calls it: a webhook, a mobile app, another service. It reads and
  validates the input, checks the session, calls a module's public API and
  shapes the response; it holds no logic of its own (`tech/architecture.md`).
- Server actions: in the module that owns the data, exported from its
  `index.ts`. Use one for the app's own forms and buttons. Anyone can call a
  server action with any arguments, so it checks input and session the same way
  (`tech/security.md`).

Base URL: `http://localhost:3000/api` locally, `https://<domain>/api` on staging
and production.

## Conventions

- JSON in and out; field names in camelCase; dates as ISO 8601 strings in UTC;
  ids as strings.
- Every response has the same envelope, typed as `ApiResponse` in
  `src/types/shared.types.ts`; `src/lib/api.ts` reads it on the client:

  ```text
  { "success": true, "data": {} }
  { "success": false, "error": "Plain message for the user", "code": "NOT_FOUND" }
  ```

- `error` is a plain message from `src/content/strings.ts`, never a stack trace
  or a database error.

## Error codes

| Code               | HTTP | When                                                  |
| ------------------ | ---- | ----------------------------------------------------- |
| `BAD_REQUEST`      | 400  | the body is not valid JSON                            |
| `UNAUTHORIZED`     | 401  | no valid session                                      |
| `FORBIDDEN`        | 403  | signed in, but not allowed                            |
| `NOT_FOUND`        | 404  | no such record, or the caller may not know it exists  |
| `VALIDATION_ERROR` | 422  | the input failed validation                           |
| `RATE_LIMITED`     | 429  | too many requests; the `Retry-After` header says when |
| `INTERNAL_ERROR`   | 500  | an unexpected error; details go to the server logs    |

## Pagination

A list endpoint takes `page` (from 1) and `pageSize` (default 20, at most 100)
and returns `items`, `total`, `page`, `pageSize` and `hasMore` as its `data`.
The first list endpoint types that shape next to `ApiResponse`. No endpoint
returns an unbounded list.

## Rate limits

Phase 1 sets the numbers with the host and auth choices.

| Endpoints                        | Limit            | Counted per        |
| -------------------------------- | ---------------- | ------------------ |
| sign-in, sign-up, password reset | `<n per window>` | `<IP and account>` |
| other public endpoints           | `<n per minute>` | `<IP>`             |
| signed-in endpoints              | `<n per minute>` | `<user>`           |
| uploads                          | `<n per hour>`   | `<user>`           |

## Endpoints

One entry per route handler or server action, grouped by module. Copy this
block:

### `<METHOD> /api/<path>` or `<module>.<actionName>`

- Purpose: `<one line>`
- Who may call it: `<public, signed in or admin>`; for which records: `<rule>`
- Input: `<fields with type and rules>`
- Output: `<the shape of data>`
- Errors: `<codes from the table>`
- Module: `@/modules/<name>`
- Tests: `<the integration test file>`
