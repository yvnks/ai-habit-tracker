# Habit Tracker API Documentation

Base URL: `http://localhost:3000/api/v1` (override with `PORT`).

All authenticated endpoints require a JWT in the `Authorization` header:

```http
Authorization: Bearer <token>
```

## Authentication

Rate limit: 5 requests/min per IP.

### Register

`POST /auth/register`

```json
{
  "email": "user@example.com",
  "username": "johndoe",
  "password": "password123",
  "firstName": "John",
  "lastName": "Doe"
}
```

- `email`: valid email, max 255 chars, lowercased before storage.
- `username`: 1–25 chars.
- `password`: at least 8 chars and at most 72 UTF-8 bytes.
- `firstName` / `lastName`: optional, max 50 chars.

Response `201 Created`:

```json
{
  "message": "User created",
  "data": {
    "user": {
      "id": "uuid",
      "email": "user@example.com",
      "username": "johndoe",
      "firstName": "John",
      "lastName": "Doe",
      "createdAt": "2026-01-01T00:00:00.000Z"
    },
    "token": "jwt-token"
  }
}
```

### Login

`POST /auth/login`

```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

Response `200 OK`:

```json
{
  "message": "Welcome back",
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "username": "johndoe",
    "firstName": "John",
    "lastName": "Doe",
    "createdAt": "2026-01-01T00:00:00.000Z"
  },
  "token": "jwt-token"
}
```

Wrong email and/or password returns the same `401` body: `{ "error": "Invalid email or password" }`.

## Habits

All habit endpoints require authentication. Rate limit: 100 requests/min per user.

A habit has: `name` (string), `description` (string), `frequency` (`daily | weekly | bi-weekly | monthly | yearly`), `targetCount` (positive integer), and optional `tagIds` (array of UUIDs).

### List Habits

`GET /habits`

Response `200 OK`: `{ "habits": [ ... ] }`. Each habit includes a `tags` array populated from `habit_tags`.

### Create Habit

`POST /habits`

```json
{
  "name": "Exercise",
  "description": "Daily workout",
  "frequency": "daily",
  "targetCount": 1
}
```

Response `201 Created`: `{ "message": "Habit created", "habit": { ... } }`.

### Update Habit

`PATCH /habits/:id` (any subset of fields; `tagIds` replaces existing tags)

```json
{
  "name": "Read for 45 minutes",
  "targetCount": 2
}
```

Response `200 OK`: `{ "message": "Updated successfully.", "habit": { ... } }`. Returns `404` if the habit does not exist or belongs to another user.

### Delete Habit

`DELETE /habits/:id`

Response `204 No Content`. Returns `404` if the habit does not exist or belongs to another user.

### Complete Habit Today

`POST /habits/:id/complete`

Records one entry for today's date. Response `201 Created`:

```json
{
  "message": "Habit completed successfully",
  "entry": {
    "id": "uuid",
    "habitId": "uuid",
    "completionDate": "2026-01-01",
    "note": null,
    "createdAt": "2026-01-01T12:00:00.000Z"
  }
}
```

Completing the same habit twice on the same calendar day returns `409 Conflict`:

```json
{
  "error": "Habit already completed today"
}
```

## Users

You can only access your own user record (`:id` must equal your authenticated user id; another id returns `403`).

### Get Current User

`GET /users/:id`

Response `200 OK`: `{ "user": { "id", "email", "username", "firstName", "lastName", "createdAt", "updatedAt" } }`. Passwords are never returned.

### Update Profile

`PATCH /users/:id`

```json
{
  "firstName": "Jane",
  "lastName": "Smith"
}
```

At least one field (`firstName` / `lastName`, each 1–50 chars) is required. Response `200 OK`: `{ "message": "Profile updated successfully", "user": { ... } }`.

### Delete Account

`DELETE /users/:id`

Response `204 No Content`. Cascades to the user's habits, entries, and habit/tag links.

## Health

`GET http://localhost:3000/health` (unauthenticated, outside `/api/v1`) → `200 OK`: `{ "status": "ok" }`.

## Error Responses

- `400` validation: `{ "error": "Validation failed", "details": [{ "field": "email", "message": "..." }] }`
- `400` invalid JSON body / unknown field types: `{ "error": "Invalid request" }`
- `401`: `{ "error": "Authentication required" }` or `{ "error": "Invalid or expired token" }`
- `403`: `{ "error": "Forbidden" }`
- `404`: `{ "error": "Not found" }` or a resource-specific error
- `409`: `{ "error": "Habit already completed today" }`
- `429`: `{ "error": "Too many requests, please try again later." }`
- `500`: `{ "error": "Internal server error" }` (details are logged server-side only)

## Rate Limiting

- `POST /auth/register` and `POST /auth/login`: 5 requests/min per IP.
- Authenticated `/users` and `/habits` endpoints: 100 requests/min per user id.
- Standard `RateLimit-*` headers are included; in-memory store (per process).

## CORS, Proxies, and Configuration

- Browser origins must be listed in `CORS_ORIGINS` (comma-separated). If unset, no CORS allow-origin headers are sent.
- Set `TRUST_PROXY` (number of proxy hops) when running behind a reverse proxy so rate limiting sees client IPs.
- Request bodies are limited to 100kb.
- See `.env.example` for all environment variables.

## Not Yet Implemented

Tag CRUD, standalone entry endpoints, habit statistics (`GET /habits/:id/stats`), `/users/profile` and `/users/password` route aliases, and pagination are not implemented yet.
