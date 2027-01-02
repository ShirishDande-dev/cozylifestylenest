# The Daily Curator — project notes for Replit Agent

## Architecture (Apr 2026)

Two artifacts under `artifacts/`:

- **`api-server`** — Python 3.11 + FastAPI backend, async SQLAlchemy 2.0 over **Supabase Postgres**. Replaces the prior Express/Drizzle stack.
- **`niche-bloom`** — React + Vite frontend (unchanged). Talks to the API via `src/lib/api.ts`.

The Replit workspace proxy maps `/api/*` to the FastAPI service on port 8080 and serves the frontend at `/`.

## Backend layout (`artifacts/api-server/app/`)

| Folder | Purpose |
| --- | --- |
| `core/` | Settings, structured logging, JWT + bcrypt primitives |
| `db/` | Async engine, `SessionLocal`, Alembic env + versions |
| `models/` | SQLAlchemy 2.0 ORM (User, Niche, Post, AffiliateLink, Subscriber, PinterestPin, ContentQueueItem) |
| `schemas/` | Pydantic v2 request/response shapes |
| `services/` | Mockable side-effects (content gen, email, Pinterest, sitemap/RSS) |
| `utils/` | Slugify, read-time, Pillow image processor (with pin generator), auth deps |
| `api/v1/endpoints/` | One router per domain — auth, niches, posts, content, affiliates, newsletter, pinterest, uploads, utility |

Routes are mounted under `/api/v1/*`. `/api/healthz` is the liveness probe; `/api/v1/health` checks DB connectivity. Swagger is at `/api/docs`, ReDoc at `/api/redoc`, OpenAPI JSON at `/api/openapi.json`.

## Database

- **Supabase Postgres** via `SUPABASE_DATABASE_URL` (ap-southeast-1 pooler).
- The config module prefers `SUPABASE_DATABASE_URL` over Replit's auto-injected `DATABASE_URL` (which points at the unused Helium DB).
- asyncpg + Supabase pooler quirks are handled in `app/db/session.py`: `NullPool`, `statement_cache_size=0`, unique prepared-statement names per connection. SSL is enabled when the DSN's `sslmode` requires it.
- Migrations live in `app/db/migrations/versions/`. Run with `alembic upgrade head` from `artifacts/api-server/`.

## Frontend integration contract

`artifacts/niche-bloom/src/lib/api.ts`:

- Same-origin by default; override with `VITE_API_URL`.
- Stores access + refresh tokens in `localStorage` (`nb.access_token`, `nb.refresh_token`).
- Auto-refreshes once on a 401 and replays the request.
- Throws `ApiError(status, body, message)` on non-2xx.

## Auth

- OAuth2 password flow → JWT access (30 min) + refresh (7 days) tokens.
- Roles: `admin`, `editor`, `viewer`. Helpers: `require_admin`, `require_editor`.
- Public registration disabled by default; set `ALLOW_REGISTRATION=true` to bootstrap the first admin.

## Removed

The previous Express/Drizzle implementation has been removed in full:

- `artifacts/api-server/src/`, `dist/`, `data/`, `build.mjs`, `tsconfig.json`, `package.json`
- `lib/api-spec`, `lib/api-zod`, `lib/api-client-react`, `lib/db`
- `@workspace/api-client-react` devDep from `artifacts/niche-bloom/package.json`

## Run locally

The Replit workflow `artifacts/api-server: API Server` runs the dev command from the artifact's `artifact.toml`:

```
uvicorn app.main:app --host 0.0.0.0 --port 8080 --reload
```

Frontend: standard Vite via the `artifacts/niche-bloom: web` workflow.

## Tests

```
cd artifacts/api-server && pytest
```

Tests use `httpx.AsyncClient` against the FastAPI app via `ASGITransport` — no real network. Some tests (`test_auth.test_register_then_login`) require `ALLOW_REGISTRATION=true` and a working DB.

## Environment variables

| Var | Purpose |
| --- | --- |
| `SUPABASE_DATABASE_URL` | Postgres connection string (required) |
| `SUPABASE_URL` / `SUPABASE_ANON_KEY` | For future Supabase Storage / Auth integration |
| `JWT_SECRET` | Signing key for access/refresh tokens — set in production! |
| `ALLOW_REGISTRATION` | `"true"` to enable `/api/v1/auth/register` |
| `CORS_ORIGINS` | Comma-separated list, defaults to `*` |
| `ENV` | `development` (default) or `production` |
