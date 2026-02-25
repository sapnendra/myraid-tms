# Myriad – Task Management Application

> Production-grade, full-stack task manager built for a technical assessment.  
> Stack: Node.js · Express · MongoDB · Next.js 14 · TypeScript · TailwindCSS

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Architecture](#2-architecture)
3. [Authentication Flow](#3-authentication-flow)
4. [Security Measures](#4-security-measures)
5. [Database Schema](#5-database-schema)
6. [API Documentation](#6-api-documentation)
7. [Environment Variables](#7-environment-variables)
8. [Local Setup](#8-local-setup)
9. [Deployment](#9-deployment)
10. [Trade-offs & Future Improvements](#10-trade-offs--future-improvements)

---

## 1. Project Overview

Myriad is a SaaS-grade task management platform with:

- Secure JWT authentication stored in HTTP-only cookies
- AES-256-CBC encryption of sensitive task data at rest
- Paginated, filterable, searchable task API
- Fully typed React frontend with protected routing
- Rate limiting, Helmet headers, and input validation throughout

---

## 2. Architecture

```
┌──────────────────────────────────────────┐
│              Next.js Client              │
│  app/ · components/ · context/ · hooks/  │
│  Axios (withCredentials) + middleware.ts │
└────────────────────┬─────────────────────┘
                     │  HTTPS + HTTP-only Cookies
┌────────────────────▼─────────────────────┐
│            Express API  /api/v1          │
│  Routes → Middleware → Controllers       │
│               ↓                          │
│            Services                      │
│         (business logic)                 │
│               ↓                          │
│     Mongoose Models / MongoDB Atlas      │
└──────────────────────────────────────────┘
```

**Clean Architecture layers:**

| Layer | Responsibility |
|---|---|
| `routes/` | URL mapping, middleware chaining |
| `controllers/` | HTTP request/response handling |
| `services/` | Business logic, encryption |
| `models/` | Mongoose schemas, indexes |
| `middleware/` | Auth, rate-limiting, error handling, validation |
| `utils/` | JWT helpers, AES encryption, response formatting |

---

## 3. Authentication Flow

```
REGISTER
  Client ──POST /auth/register──► Validate → Hash pwd (bcrypt 12) → Save User
                                ◄── 201 + accessToken cookie (HTTP-only, 15 min)
                                       + refreshToken cookie (HTTP-only, 7 days)

LOGIN
  Client ──POST /auth/login────► Validate → Compare hash → Issue tokens
                                ◄── 200 + cookies (same as above)

AUTHENTICATED REQUEST
  Client ──GET /tasks──────────► authenticate middleware reads accessToken cookie
                                  → verifyJWT → attach req.user → controller
                                ◄── 200 + response

LOGOUT
  Client ──POST /auth/logout───► Clear cookies + nullify refreshToken in DB
                                ◄── 200

NEXT.JS ROUTE PROTECTION
  middleware.ts reads accessToken cookie at the Edge:
    • No cookie on /dashboard → redirect /login
    • Cookie present on /login  → redirect /dashboard
```

---

## 4. Security Measures

| Measure | Implementation |
|---|---|
| Password hashing | bcrypt, salt rounds 12 |
| JWT storage | HTTP-only, Secure (prod), SameSite=strict |
| Payload encryption | AES-256-CBC on task descriptions |
| Security headers | Helmet with strict CSP |
| Rate limiting | Global (100 req / 15 min), Auth (10 req / 15 min) |
| Input validation | express-validator on all routes |
| Mongo injection | Mongoose typed queries; no raw operator injection |
| CORS | Single origin whitelist; credentials: true |
| Payload size | 10 KB body limit |
| Error handling | Centralised; no stack traces in production |

---

## 5. Database Schema

### User

| Field | Type | Notes |
|---|---|---|
| `name` | String | 2–60 chars |
| `email` | String | unique, indexed, lowercased |
| `password` | String | bcrypt hash, select: false |
| `role` | Enum | `user` \| `admin` |
| `refreshToken` | String | select: false |
| `isActive` | Boolean | soft-disable accounts |

### Task

| Field | Type | Notes |
|---|---|---|
| `title` | String | 3–120 chars, indexed |
| `description` | String | AES-256 encrypted at rest |
| `status` | Enum | `pending` \| `in-progress` \| `completed` |
| `userId` | ObjectId | ref User, indexed |
| `isDeleted` | Boolean | soft delete |
| `deletedAt` | Date | set on soft delete |

**Compound indexes:** `(userId, status)`, `(userId, title text)`, `(userId, createdAt)`, `(userId, isDeleted)`

---

## 6. API Documentation

Base URL: `http://localhost:5000/api/v1`

### Auth

#### POST `/auth/register`
```json
// Request
{ "name": "Jane Doe", "email": "jane@example.com", "password": "P@ssw0rd!" }

// Response 201
{ "success": true, "message": "Account created successfully.", "data": { "user": { ... } } }
```

#### POST `/auth/login`
```json
// Request
{ "email": "jane@example.com", "password": "P@ssw0rd!" }

// Response 200
{ "success": true, "message": "Logged in successfully.", "data": { "user": { ... } } }
```

#### POST `/auth/logout`
```json
// Response 200
{ "success": true, "message": "Logged out successfully." }
```

#### GET `/auth/me` _(requires auth cookie)_
```json
// Response 200
{ "success": true, "data": { "user": { "userId": "...", "role": "user" } } }
```

---

### Tasks _(all require auth cookie)_

#### GET `/tasks`

| Query Param | Type | Default | Description |
|---|---|---|---|
| `page` | number | 1 | Page number |
| `limit` | number | 10 | Items per page (max 100) |
| `search` | string | — | Case-insensitive title search |
| `status` | string | — | `pending` \| `in-progress` \| `completed` |

```json
// Response 200
{
  "success": true,
  "data": [ { "_id": "...", "title": "...", "description": "decrypted text", "status": "pending", ... } ],
  "meta": { "page": 1, "limit": 10, "totalItems": 42, "totalPages": 5 }
}
```

#### POST `/tasks`
```json
// Request
{ "title": "Design landing page", "description": "Use Figma…", "status": "pending" }

// Response 201
{ "success": true, "message": "Task created.", "data": { "task": { ... } } }
```

#### PUT `/tasks/:id`
```json
// Request (all fields optional)
{ "title": "Updated title", "status": "in-progress" }

// Response 200
{ "success": true, "message": "Task updated.", "data": { "task": { ... } } }
```

#### DELETE `/tasks/:id`
```json
// Response 200
{ "success": true, "message": "Task deleted." }
```

---

## 7. Environment Variables

### Backend (`server/.env`)

| Variable | Required | Description |
|---|---|---|
| `NODE_ENV` | ✓ | `development` \| `production` |
| `PORT` | ✓ | Express server port (default 5000) |
| `MONGODB_URI` | ✓ | MongoDB Atlas connection string |
| `JWT_SECRET` | ✓ | JWT signing secret (≥32 chars) |
| `JWT_EXPIRES_IN` | | Access token TTL (default `15m`) |
| `REFRESH_TOKEN_SECRET` | | Refresh token secret |
| `REFRESH_TOKEN_EXPIRES_IN` | | Refresh token TTL (default `7d`) |
| `ENCRYPTION_KEY` | ✓ | Exactly 32 bytes for AES-256 |
| `ENCRYPTION_IV` | ✓ | Exactly 16 bytes for AES IV |
| `FRONTEND_URL` | ✓ | Allowed CORS origin |
| `RATE_LIMIT_WINDOW_MS` | | Rate limit window ms (default 900000) |
| `RATE_LIMIT_MAX` | | Global max requests (default 100) |
| `AUTH_RATE_LIMIT_MAX` | | Auth max requests (default 10) |

### Frontend (`client/.env.local`)

| Variable | Required | Description |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | ✓ | Backend API base URL |

---

## 8. Local Setup

### Prerequisites
- Node.js ≥ 18
- MongoDB Atlas account (or local MongoDB)

### Backend

```bash
cd server
cp .env.example .env
# Fill in all required values in .env
npm install
npm run dev          # nodemon, port 5000
```

### Frontend

```bash
cd client
cp .env.example .env.local
# Set NEXT_PUBLIC_API_URL=http://localhost:5000/api/v1
npm install
npm run dev          # Next.js dev server, port 3000
```

Open [http://localhost:3000](http://localhost:3000)

---

## 9. Deployment

### Backend → Render

1. Push `server/` to a GitHub repository.
2. Create a new **Web Service** on Render.
3. Set build command: `npm install`; start command: `npm start`.
4. Add all environment variables from Section 7 in the Render dashboard.
5. Set `NODE_ENV=production` and `FRONTEND_URL=https://your-vercel-app.vercel.app`.

### Frontend → Vercel

1. Push `client/` to a GitHub repository.
2. Import the repo into Vercel.
3. Add environment variable: `NEXT_PUBLIC_API_URL=https://your-render-service.onrender.com/api/v1`.
4. Deploy.

### MongoDB Atlas

1. Create a free M0 cluster.
2. Add a database user and whitelist `0.0.0.0/0` (or Render's IPs).
3. Copy the connection string into `MONGODB_URI`.

---

## 10. Trade-offs & Future Improvements

| Area | Current | Improvement |
|---|---|---|
| Refresh token | Stored plain in DB | Hash before storing; implement rotation |
| AES IV | Static from env | Generate random IV per encryption, prepend to ciphertext |
| Search | Regex on title | MongoDB Atlas Search (full-text, typo-tolerant) |
| Auth | Cookie-only JWT | Add PKCE OAuth (Google, GitHub) |
| Testing | None | Jest + Supertest for API; Playwright for E2E |
| Caching | None | Redis for session and task list caching |
| File uploads | None | S3 attachments on tasks |
| Real-time | None | WebSocket or SSE for live task updates |
| CI/CD | None | GitHub Actions → Render + Vercel auto-deploy |
| Observability | console.log | Structured logging (pino) + Sentry error tracking |
