# The Daily Curator — FastAPI Backend

A FastAPI backend for The Daily Curator multi-niche blogging platform. Replaces the prior Express server.

## Architecture decisions

1. **Database — Supabase Postgres.** Managed, reliable, includes Storage and Auth for future use. The connection string lives in `SUPABASE_DATABASE_URL`. The app converts it to the asyncpg driver at runtime, and Alembic uses the psycopg2 variant for migrations. We disable asyncpg's prepared-statement cache so the same code works against Supabase's PgBouncer pooler.

2. **Frontend ↔ backend communication.** The React + Vite frontend calls JSON over HTTPS to `/api/v1/*` on the same origin (the workspace proxy fronts both services). The frontend uses a small `lib/api.ts` wrapper that attaches the JWT and refreshes on 401. Server-side fetches (Vite SSG, scripts) hit the same paths.

3. **Authentication strategy.** OAuth2 password flow → short-lived JWT access tokens (30 min default) + longer refresh tokens (7 days). `Authorization: Bearer <token>` on protected routes. Roles: `admin`, `editor`, `viewer`. Public registration is disabled by default — flip `ALLOW_REGISTRATION=true` to bootstrap the first admin.

4. **Project structure.** Domain-grouped under `app/`:
   - `core/` — settings, logging, security primitives
   - `db/` — engine, session, Alembic
   - `models/` — SQLAlchemy 2.0 ORM
   - `schemas/` — Pydantic v2
   - `services/` — third-party integrations (mocked for now)
   - `utils/` — reusable helpers
   - `api/v1/endpoints/` — one router per domain

## Run locally (Replit)

```bash
# from artifacts/api-server/
alembic upgrade head
uvicorn app.main:app --host localhost --port 8080 --reload
```

The Replit workspace proxy serves the API at `/api`, so `https://<your-repl-url>/api/healthz` should return `{"ok":true}`.

## Run with Docker

```bash
docker compose up --build
```

## Database migrations

```bash
alembic revision --autogenerate -m "describe change"
alembic upgrade head
alembic downgrade -1
```

## API documentation

- Swagger UI: `/api/docs`
- ReDoc: `/api/redoc`
- OpenAPI JSON: `/api/openapi.json`

## Frontend usage example

```ts
import { api } from "@/lib/api";

const posts = await api.get("/api/v1/posts?niche_slug=home-decor");
const me = await api.get("/api/v1/auth/me"); // attaches Bearer automatically
```
