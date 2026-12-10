# AGENTS.md

## Status: skeleton, not a working API

- Express 5 + TypeScript (ESM, run directly by Node type-stripping — no build) + Drizzle/Postgres habit-tracker API.
- All routes in `src/routes/` are stubs returning hardcoded JSON. No auth, hashing, or DB queries are wired up, despite `bcrypt`/`jose` dependencies and `API_DOCS.md` describing them. Trust code over docs.
- Entrypoints: `index.ts` (root) listens on `env.PORT`; `src/server.ts` only builds/exports the app and mounts `/api/v1/auth`, `/api/v1/users`, `/api/v1/habits`.

## Commands

- Dev: `npm run dev` (`node --watch index.ts`). Do not use `npm start` — it runs `src/server.ts`, which never calls `listen()` and exits immediately.
- Tests: `npm test` / `npm run test:watch`. Single test: `npx vitest run <file> -t "<name>"`.
- No `lint`, `typecheck`, `build`, or `format` scripts exist. Typecheck manually with `npx tsc --noEmit` — it currently fails only on missing declarations for `custom-env` and `morgan` (`@types/pg` is installed, so `pg` is typed).
- DB: no npm scripts; use `npx drizzle-kit ...` — but fix `drizzle.config.ts` first (see Gotchas).

## Environment (`env.ts`, repo root)

- Importing `env.ts` has side effects: defaults `APP_STAGE=dev`, loads `.env` (dev) or `.env.test` (test) via `custom-env`, loads nothing in production, then Zod-parses `process.env` and `process.exit(1)` on failure.
- Required: `DATABASE_URL` (`postgresql://...`), `JWT_SECRET` (≥32 chars). Optional: `PORT` (3000), `JWT_EXPIRES_IN` (`7d`), `BCRYPT_ROUNDS` (10–20, default 12), `NODE_ENV`, `APP_STAGE` (`dev|test|production`).
- `.env.example` and `.env.test` are both empty — derive variables from `env.ts`. `.env` is gitignored; `.env.test` is not, so don't put real secrets in it.

## Conventions / quirks

- Relative imports must include the `.ts` extension (`allowImportingTsExtensions`, `module: nodenext`); tsconfig is `noEmit` with `strict`, `verbatimModuleSyntax` (use `import type`), `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`.
- Style (`.prettierrc`, though Prettier isn't installed): no semicolons, single quotes.
- Zod v4 (`error.issues`, not `.errors`). Runtime is Express 5 but `@types/express` is v4 — expect type friction there.

## Gotchas — broken or incomplete, verify before building on them

- `src/middlewares/validation.middleware.ts`: `validateBody`/`validateParam`/`validateQuery` never call `next()` on success (and param/query don't assign parsed values), so a successfully validated request hangs — e.g. `POST /api/v1/habits`. Fix before wiring more routes through them.
- `src/model/schema.ts` needs review before generating migrations: `enteries` is mapped to `pgTable('habits')` (duplicate of the `habits` table) with its `habitId` column named `'user_id'`; `tags.id` is `unique`/`notNull` but not PK/`defaultRandom`; `users.password` is `varchar(24)` — too short for a bcrypt hash; `habits.isActive` defaults to `false`; column is `targetCounts` (docs say `targetCount`).
- `drizzle.config.ts` points at `./src/db/schema.ts` (doesn't exist; real path is `./src/model/schema.ts`) and `./migrations` (doesn't exist).
- `src/model/connection.model.ts` is unfinished and unimported: `createPool()` is never called/exported, no Drizzle instance exists, `isProd`/`remember` imports are unused. Nothing imports the schema except this file.
- Tests: there are no test files, and `vitest.config.ts` sets `globalSetup: ['./tests/setup/globalSetup.ts']` — that file doesn't exist, so any test run fails until it's created or the setting removed. Config already forces single-threaded execution (`pool: 'threads'`, `singleThread: true`) and `globals: true`.
- `API_DOCS.md` is aspirational and conflicts with code: base path `/api` (actual `/api/v1`), `PUT /users/profile|password`, `GET /habits/:id/stats`, pagination, and rate limiting are documented but not implemented (habit updates are `PATCH`, login returns 201 with no token). `my_first_collection.yaml` is an Insomnia collection hitting the real `/api/v1` paths.
