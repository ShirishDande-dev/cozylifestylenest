# The Daily Curator

A multi-niche AI-assisted blogging platform.

- **Frontend** — React + Vite at [`artifacts/niche-bloom`](artifacts/niche-bloom/), served at `/`.
- **Backend** — Python 3.11 + FastAPI + SQLAlchemy 2.0 (async) at [`artifacts/api-server`](artifacts/api-server/), served at `/api`.
- **Database** — Supabase Postgres, accessed via `SUPABASE_DATABASE_URL`.

See [`replit.md`](replit.md) for the full architecture overview, and [`artifacts/api-server/README.md`](artifacts/api-server/README.md) for backend details.

## Quick start

The Replit workflows already run both services. To poke the API directly:

```bash
curl https://<your-replit-url>/api/healthz   # → {"ok":true}
curl https://<your-replit-url>/api/v1/health # → {"status":"ok","db":"connected",...}
open  https://<your-replit-url>/api/docs     # Swagger UI
```

## Backend layout

```
artifacts/api-server/
├── app/
│   ├── core/        # config, logging, JWT + bcrypt
│   ├── db/          # async engine, Alembic
│   ├── models/      # SQLAlchemy 2.0 ORM
│   ├── schemas/     # Pydantic v2
│   ├── services/    # mocked integrations (content, email, pinterest)
│   ├── utils/       # slugify, image processing, auth deps
│   └── api/v1/      # routers — auth, niches, posts, content, affiliates,
│                    #          newsletter, pinterest, uploads, utility
├── tests/           # pytest + httpx ASGI transport
├── alembic.ini
├── Dockerfile
└── requirements.txt
```

## Migrations

```bash
cd artifacts/api-server
alembic revision --autogenerate -m "describe change"
alembic upgrade head
```

## Running tests

```bash
cd artifacts/api-server
pytest
```
