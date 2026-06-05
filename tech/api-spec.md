# API Specification

> Document all API endpoints here. This is the contract between frontend and
> backend. AI agents: load this before writing API route handlers or
> data-fetching code.

---

## Base URL

- **Development:** `http://localhost:3000/api`
- **Production:** `https://yourapp.com/api`

## Authentication

All protected endpoints require a valid session cookie (set by Auth.js).

- Unauthenticated: `401 Unauthorized`
- Unauthorized (wrong role): `403 Forbidden`

## Standard Response Envelope

```typescript
// Success
{ "success": true, "data": T }

// Error
{ "success": false, "error": "Human-readable message", "code": "MACHINE_CODE" }
```

## Pagination (list endpoints)

```typescript
{
  "success": true,
  "data": {
    "items": T[],
    "total": number,
    "page": number,        // 1-indexed
    "pageSize": number,    // default: 20, max: 100
    "hasMore": boolean
  }
}
```

---

## Endpoints

### Authentication

| Method | Path                | Auth | Description                    |
| ------ | ------------------- | ---- | ------------------------------ |
| `GET`  | `/api/auth/session` | —    | Get current session            |
| `POST` | `/api/auth/signin`  | —    | Sign in (delegated to Auth.js) |
| `POST` | `/api/auth/signout` | ✅   | Sign out                       |

---

### Users

| Method   | Path            | Auth     | Description                 |
| -------- | --------------- | -------- | --------------------------- |
| `GET`    | `/api/users/me` | ✅       | Get current user profile    |
| `PATCH`  | `/api/users/me` | ✅       | Update current user profile |
| `DELETE` | `/api/users/me` | ✅       | Delete account              |
| `GET`    | `/api/users`    | 🔑 Admin | List all users              |

#### `GET /api/users/me`

**Response:**

```json
{
  "success": true,
  "data": {
    "id": "usr_abc123",
    "name": "Jane Smith",
    "email": "jane@example.com",
    "image": "https://...",
    "role": "user",
    "createdAt": "2026-01-15T10:00:00Z",
    "updatedAt": "2026-03-01T12:00:00Z"
  }
}
```

#### `PATCH /api/users/me`

**Request body (all optional):**

```json
{ "name": "Jane Smith", "image": "https://..." }
```

---

### [Feature Resource — Replace with your entities]

| Method   | Path                   | Auth | Description      |
| -------- | ---------------------- | ---- | ---------------- |
| `GET`    | `/api/[resources]`     | ✅   | List (paginated) |
| `POST`   | `/api/[resources]`     | ✅   | Create           |
| `GET`    | `/api/[resources]/:id` | ✅   | Get by ID        |
| `PATCH`  | `/api/[resources]/:id` | ✅   | Update           |
| `DELETE` | `/api/[resources]/:id` | ✅   | Delete           |

---

## Error Codes

| Code               | HTTP Status | Meaning                     |
| ------------------ | ----------- | --------------------------- |
| `UNAUTHORIZED`     | 401         | No session                  |
| `FORBIDDEN`        | 403         | Insufficient permissions    |
| `NOT_FOUND`        | 404         | Resource doesn't exist      |
| `VALIDATION_ERROR` | 422         | Input failed Zod validation |
| `RATE_LIMITED`     | 429         | Too many requests           |
| `INTERNAL_ERROR`   | 500         | Unexpected server error     |

---

## Rate Limiting

| Endpoint Group                  | Limit                |
| ------------------------------- | -------------------- |
| Auth endpoints                  | 10 requests / 15 min |
| API endpoints (authenticated)   | 100 / min            |
| API endpoints (unauthenticated) | 10 / min             |
| File upload                     | 20 / hour            |
