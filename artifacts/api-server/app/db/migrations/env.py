from __future__ import annotations

from logging.config import fileConfig

from alembic import context
from sqlalchemy import engine_from_config, pool

config = context.config
if config.config_file_name is not None:
    fileConfig(config.config_file_name)

from app.core.config import settings

# Get URL from settings and ensure it uses the sync psycopg2 driver
database_url = settings.sync_database_url
if not database_url:
    raise ValueError("SYNC_DATABASE_URL is not set in environment variables or .env file")

if database_url.startswith("postgres://"):
    database_url = database_url.replace("postgres://", "postgresql+psycopg2://", 1)
elif database_url.startswith("postgresql://"):
    database_url = database_url.replace("postgresql://", "postgresql+psycopg2://", 1)

config.set_main_option("sqlalchemy.url", database_url)

from app.db.base import Base
# In env.py, after importing Base, also import all models so Alembic sees them:
from app.models.user import User  # noqa: F401
from app.models.post import Post  # noqa: F401
from app.models.niche import Niche  # noqa: F401
from app.models.pinterest_token import PinterestToken  # noqa: F401
from app.models.pinterest_pin import PinterestPin  # noqa: F401
from app.models.affiliate_link import AffiliateLink  # noqa: F401
from app.models.subscriber import Subscriber  # noqa: F401
from app.models.content_queue import ContentQueueItem  # noqa: F401
target_metadata = Base.metadata


def run_migrations_offline() -> None:
    url = config.get_main_option("sqlalchemy.url")
    context.configure(
        url=url,
        target_metadata=target_metadata,
        literal_binds=True,
        dialect_opts={"paramstyle": "named"},
        compare_type=True,
    )
    with context.begin_transaction():
        context.run_migrations()


def run_migrations_online() -> None:
    connectable = engine_from_config(
        config.get_section(config.config_ini_section, {}),
        prefix="sqlalchemy.",
        poolclass=pool.NullPool,
    )

    with connectable.connect() as connection:
        context.configure(
            connection=connection,
            target_metadata=target_metadata,
            compare_type=True,
        )
        with context.begin_transaction():
            context.run_migrations()


if context.is_offline_mode():
    run_migrations_offline()
else:
    run_migrations_online()
