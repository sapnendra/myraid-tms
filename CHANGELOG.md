# API Documentation

**Base URL (local):** `http://localhost:5000/api/v1`  
**Base URL (production):** `https://tms-api.sapnendra.tech/api/v1`

---

All responses follow a consistent envelope:

```json
{
  "success": true | false,
  "message": "Readable message",
  "data": { ... },
  "meta": { ... }
}
```

Authentication is cookie-based. On successful login or register the server sets two HTTP-only cookies automatically:
- `accessToken` — expires in 15 minutes
- `refreshToken` — expires in 7 days

All protected endpoints require the `accessToken` cookie to be present. No `Authorization` header is needed.

---

## Auth Endpoints

### POST /auth/register

Create a new account with email and password.

**Request body:**

```json
{
  "name": "Sapnendra Jaiswal",
  "email": "sapnendra@example.com",
  "password": "SecureP@ss1"
}
```

**Validation rules:**
- `name` — required, 2 to 60 characters
- `email` — required, valid email format
- `password` — required, minimum 8 characters, must include at least one uppercase letter, one lowercase letter, one number, and one special character (`@$!%*?&#^()_-+=`)

**Response 201:**

```json
{
  "success": true,
  "message": "Account created successfully.",
  "data": {
    "user": {
      "_id": "65f1a2b3c4d5e6f7a8b9c0d1",
      "name": "Sapnendra Jaiswal",
      "email": "sapnendra@example.com",
      "role": "user",
      "avatar": null,
      "authProvider": "local",
      "isActive": true,
      "createdAt": "2026-02-25T10:00:00.000Z",
      "updatedAt": "2026-02-25T10:00:00.000Z"
    }
  }
}
```

**Response 409 — email already registered:**

```json
{
  "success": false,
  "message": "An account with this email already exists."
}
```

**Response 422 — validation failure:**

```json
{
  "success": false,
  "message": "Validation failed.",
  "errors": [
    { "field": "password", "message": "Password must contain at least one uppercase letter." },
    { "field": "email", "message": "Please provide a valid email address." }
  ]
}
```

---

### POST /auth/login

Authenticate with email and password.

**Request body:**

```json
{
  "email": "sapnendra@example.com",
  "password": "SecureP@ss1"
}
```

**Response 200:**

```json
{
  "success": true,
  "message": "Logged in successfully.",
  "data": {
    "user": {
      "_id": "65f1a2b3c4d5e6f7a8b9c0d1",
      "name": "Sapnendra Jaiswal",
      "email": "sapnendra@example.com",
      "role": "user",
      "avatar": null,
      "authProvider": "local",
      "createdAt": "2026-02-25T10:00:00.000Z",
      "updatedAt": "2026-02-25T10:00:00.000Z"
    }
  }
}
```

**Response 401 — wrong credentials:**

```json
{
  "success": false,
  "message": "Invalid email or password."
}
```

---

### GET /auth/google

Initiates the Google OAuth 2.0 flow. This endpoint is visited directly by the browser (not via `fetch` or `axios`). It redirects to the Google account chooser screen.

No request body or headers required.

After the user grants access, Google redirects back to `GET /auth/google/callback`, which sets the auth cookies and redirects the browser to `FRONTEND_URL/auth/callback`.

---

### GET /auth/google/callback

Handled internally by Passport.js. Not called directly. On success, sets `accessToken` and `refreshToken` cookies and redirects to the frontend. On failure, redirects to `/login?error=google_auth_failed`.

---

### POST /auth/logout

Clears the `accessToken` and `refreshToken` cookies. Does not require a valid session — always succeeds so cookies are always cleared.

**Request body:** none

**Response 200:**

```json
{
  "success": true,
  "message": "Logged out successfully."
}
```

---

### GET /auth/me

Returns the currently authenticated user. Requires the `accessToken` cookie.

**Response 200:**

```json
{
  "success": true,
  "message": "Success",
  "data": {
    "user": {
      "_id": "65f1a2b3c4d5e6f7a8b9c0d1",
      "name": "Sapnendra Jaiswal",
      "email": "sapnendra@example.com",
      "role": "user",
      "avatar": "https://lh3.googleusercontent.com/...",
      "authProvider": "google",
      "createdAt": "2026-02-25T10:00:00.000Z",
      "updatedAt": "2026-02-25T10:00:00.000Z"
    }
  }
}
```

**Response 401 — no or invalid cookie:**

```json
{
  "success": false,
  "message": "Authentication required. Please log in."
}
```

**Response 401 — expired cookie:**

```json
{
  "success": false,
  "message": "Session expired. Please log in again."
}
```

---

## Task Endpoints

All task endpoints require the `accessToken` cookie. Tasks are scoped to the authenticated user — a user can only read and modify their own tasks.

---

### GET /tasks

Returns a paginated, filterable list of tasks for the authenticated user.

**Query parameters:**

| Parameter | Type    | Default | Description                                      |
|-----------|---------|---------|--------------------------------------------------|
| `page`    | integer | 1       | Page number, minimum 1                           |
| `limit`   | integer | 10      | Items per page, between 1 and 100                |
| `search`  | string  | —       | Case-insensitive search against the title field  |
| `status`  | string  | —       | Filter by status: `pending`, `in-progress`, `completed` |

**Example request:**

```
GET /tasks?page=1&limit=9&status=pending&search=design
```

**Response 200:**

```json
{
  "success": true,
  "message": "Success",
  "data": [
    {
      "_id": "65f2b3c4d5e6f7a8b9c0d1e2",
      "title": "Design landing page",
      "description": "Use Figma to create wireframes for the homepage.",
      "status": "pending",
      "userId": "65f1a2b3c4d5e6f7a8b9c0d1",
      "isDeleted": false,
      "createdAt": "2026-02-25T11:00:00.000Z",
      "updatedAt": "2026-02-25T11:00:00.000Z"
    }
  ],
  "meta": {
    "page": 1,
    "limit": 9,
    "totalItems": 1,
    "totalPages": 1
  }
}
```

**Response 200 — no tasks found:**

```json
{
  "success": true,
  "message": "Success",
  "data": [],
  "meta": {
    "page": 1,
    "limit": 9,
    "totalItems": 0,
    "totalPages": 0
  }
}
```

---

### POST /tasks

Create a new task.

**Request body:**

```json
{
  "title": "Write unit tests",
  "description": "Cover auth service and task service with Jest.",
  "status": "pending"
}
```

**Validation rules:**
- `title` — required, 3 to 120 characters
- `description` — optional, string, maximum 2000 characters. Stored AES-256 encrypted, returned decrypted.
- `status` — optional, one of `pending`, `in-progress`, `completed`. Defaults to `pending`.

**Response 201:**

```json
{
  "success": true,
  "message": "Task created.",
  "data": {
    "task": {
      "_id": "65f2b3c4d5e6f7a8b9c0d1e2",
      "title": "Write unit tests",
      "description": "Cover auth service and task service with Jest.",
      "status": "pending",
      "userId": "65f1a2b3c4d5e6f7a8b9c0d1",
      "isDeleted": false,
      "createdAt": "2026-02-25T12:00:00.000Z",
      "updatedAt": "2026-02-25T12:00:00.000Z"
    }
  }
}
```

**Response 422 — validation failure:**

```json
{
  "success": false,
  "message": "Validation failed.",
  "errors": [
    { "field": "title", "message": "Title is required." },
    { "field": "status", "message": "Status must be one of: pending, in-progress, completed." }
  ]
}
```

---

### PUT /tasks/:id

Update an existing task. All fields are optional — only the fields provided are updated.

**URL parameter:** `id` — the task `_id`

**Request body (all fields optional):**

```json
{
  "title": "Write unit and integration tests",
  "description": "Updated scope to include integration tests.",
  "status": "in-progress"
}
```

**Response 200:**

```json
{
  "success": true,
  "message": "Task updated.",
  "data": {
    "task": {
      "_id": "65f2b3c4d5e6f7a8b9c0d1e2",
      "title": "Write unit and integration tests",
      "description": "Updated scope to include integration tests.",
      "status": "in-progress",
      "userId": "65f1a2b3c4d5e6f7a8b9c0d1",
      "isDeleted": false,
      "createdAt": "2026-02-25T12:00:00.000Z",
      "updatedAt": "2026-02-25T13:00:00.000Z"
    }
  }
}
```

**Response 404 — task not found or belongs to another user:**

```json
{
  "success": false,
  "message": "Task not found."
}
```

---

### DELETE /tasks/:id

Soft-deletes a task. The record is not removed from the database — `isDeleted` is set to `true` and `deletedAt` is recorded. Deleted tasks are excluded from all list queries.

**URL parameter:** `id` — the task `_id`

**Request body:** none

**Response 200:**

```json
{
  "success": true,
  "message": "Task deleted."
}
```

**Response 404 — task not found or belongs to another user:**

```json
{
  "success": false,
  "message": "Task not found."
}
```

---

## Error Reference

| HTTP Status | When it occurs |
|-------------|----------------|
| 400 | Malformed request |
| 401 | Missing, invalid, or expired `accessToken` cookie |
| 403 | Authenticated but not authorised for the action |
| 404 | Resource not found or does not belong to the authenticated user |
| 409 | Conflict, e.g. email already registered |
| 422 | Request body failed validation |
| 429 | Rate limit exceeded |
| 500 | Unexpected server error |

**Rate limits:**

| Scope | Limit |
|-------|-------|
| Global (all routes) | 100 requests per 15 minutes |
| Auth routes only | 10 requests per 15 minutes |
