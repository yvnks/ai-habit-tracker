# AGENTS.md

## Status

- Express 5 + TypeScript (ESM, run directly by Node type-stripping) + Drizzle/Postgres habit-tracker API.
- Implemented: auth (`register`, `login`), habit listing/create/update/delete/complete with validation and ownership checks, self-only user read/update/delete, JWT auth, rate limiting, health check, JSON 404/error handlers, DB schema + migrations `0000`–`0003`.
- Not implemented: tag CRUD, standalone entries endpoints, habit statistics, `/users/profile` and `/users/password` route aliases (use `/users/:id`), pagination.

## Commands

- Node requirement: `>=22.18.0` (`engines` in `package.json`, `.nvmrc`).
- Dev: `npm run dev` (`node --watch index.ts`).
- Start: `npm start` (`node index.ts`; `index.ts` calls `listen()` and handles SIGTERM/SIGINT shutdown).
- Quality: `npm run typecheck`, `npm run lint`, `npm run format`, `npm run format:check`.
- Tests: `npm test`, `npm run test:watch`, `npm run test:coverage`. Tests are unit tests (no DB required); `.env.test` holds safe dummy values.
- DB: `npm run db:generate`, `npm run db:migrate`, `npm run db:push`, `npm run db:studio`.
- Seed: `npm run db:seed` (usage: `node src/db/seed.ts [-i] [-d [--force]]`). `-d` refuses production, prompts for confirmation, and requires `--force` in non-interactive shells.

## Environment (`env.ts`, repo root)

- Importing `env.ts` loads env files as a side effect: stage comes from `APP_STAGE`, falling back to `NODE_ENV`, else `dev`. `dev` loads `.env`; `test` loads `.env.test`; `production` loads nothing.
- Parses with Zod. On failure it logs issues and throws `Error` (no `process.exit`).
- Required: `DATABASE_URL` (`postgresql://...`), `JWT_SECRET` (≥32 chars).
- Optional: `PORT` (int 1–65535, default 3000), `CORS_ORIGINS` (comma-separated allow-list; no CORS headers if unset), `TRUST_PROXY` (trusted proxy hop count, optional), `JWT_EXPIRES_IN` (`<number><ms|s|m|h|d|w>`, default `7d`), `BCRYPT_ROUNDS` (int 10–20, default 12), `NODE_ENV`.
- `.env.example` documents all variables with placeholders; `.env.test` is tracked with test-only values; `.env` is gitignored.

## Architecture / conventions

- Routes: `src/routes/` mounted at `/api/v1/auth`, `/api/v1/users`, `/api/v1/habits` in `src/server.ts`; unauthenticated `GET /health`. JSON body limit 100kb; JSON 404 and error handlers at the end of the middleware chain.
- Controllers: `src/controllers/{auth,habit,user}.controller.ts`. Habit delete/complete and user read/update/delete are DB-backed; users can only access their own `:id` (403 otherwise). Habit completion returns 409 on same-day duplicates.
- Auth: bcrypt hashing; JWT HS256 via `jose` with issuer/audience `habit-tracker-api`; payload validated by Zod. Middleware requires `Authorization: Bearer <token>` and returns 401 otherwise. Login returns 200; register returns 201.
- Email is lowercased in auth schemas; password requires ≥8 chars and ≤72 UTF-8 bytes. Login returns a generic 401 for bad email/password and compares against a dummy hash when the user is missing.
- Rate limits: auth routes 5 req/min/IP; authenticated user/habit routes 100 req/min per user id (in-memory store).
- Validation middleware (`src/middlewares/validation.middleware.ts`): calls `next()` on success, assigns parsed body/params, and shadows Express 5's getter-only `req.query` via `Object.defineProperty`.
- Errors: use `logError()` from `utils/logError.ts` (logs error name/code, not raw DB params). Controllers return sanitized JSON errors.
- DB access: `src/db/connection.model.ts` exports `db`, `closeDb()` (idempotent). Pool has timeouts and `pool.on('error')`; dev uses `@epic-web/remember`, prod/test do not.
- Schema (`src/db/schema.ts`): all timestamps are `withTimezone: true`; `entries.completionDate` is `date` with unique `(habit_id, completion_date)`; `habit_tags` is snake_case with composite PK `(habit_id, tag_id)` + `tag_id` index; `tags.color` has a hex check constraint; `habits.frequency` is enum `daily|weekly|bi-weekly|monthly|yearly`; `habits.is_active` defaults true; `target_count` NOT NULL default 1; `updatedAt` uses `$onUpdate`; users have a unique index on `lower(email)`; FK indexes on `habits.user_id` and `habit_tags.tag_id`.
- Imports: relative imports must include the `.ts` extension (`allowImportingTsExtensions`, `module: nodenext`); `verbatimModuleSyntax` (use `import type`); `noUncheckedIndexedAccess: true`, `exactOptionalPropertyTypes: true`, `strict: true`, `types: ["node"]`.
- Style: Prettier (`semi: false`, `singleQuote: true`) and ESLint flat config (`eslint.config.js`). CI: `.github/workflows/ci.yml`.
- Zod v4 (`error.issues`, `z.email()`, `z.uuid()`).

## Docs and tests

- `API_DOCS.md` documents the implemented endpoints at `/api/v1` (health at `/health`), PATCH updates, error shapes, rate limits, and unimplemented features.
- `my_first_collection.yaml` is an Insomnia collection with folders for Auth, Habits, Users, and Health using `origin`, `base_url`, `token`, `user_id`, and `habit_id` environment variables.
- Tests cover middleware, schemas, auth/rate limiting, route authorization/validation, CORS, health/404/error handling. No DB integration tests (controllers are mocked where needed).
