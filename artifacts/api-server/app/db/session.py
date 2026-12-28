from __future__ import annotations

from typing import AsyncIterator
from uuid import uuid4

from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine
from sqlalchemy.pool import NullPool

from app.core.config import settings


# Supabase pooler (PgBouncer transaction mode) doesn't reliably preserve session state
# across queries — each "logical" connection may land on a different backend. We therefore
# disable connection pooling on our side (NullPool), turn off asyncpg's statement caches,
# and give every prepared statement a unique name so cross-connection collisions are
# impossible. This is the same recipe Supabase recommends for asyncpg + Supavisor / pgbouncer.
_connect_args = dict(settings.asyncpg_connect_args)
_connect_args.setdefault(
    "prepared_statement_name_func", lambda: f"__asyncpg_{uuid4().hex}__"
)

if not settings.async_database_url:
    raise ValueError("DATABASE_URL or SUPABASE_DATABASE_URL is not set. Check your .env file.")

engine = create_async_engine(
    settings.async_database_url,
    poolclass=NullPool,
    connect_args=_connect_args,
    future=True,
)

SessionLocal = async_sessionmaker(
    engine,
    expire_on_commit=False,
    class_=AsyncSession,
)


async def get_db() -> AsyncIterator[AsyncSession]:
    async with SessionLocal() as session:
        try:
            yield session
        except Exception:
            await session.rollback()
            raise
