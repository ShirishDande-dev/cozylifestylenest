from __future__ import annotations

from functools import lru_cache
from pathlib import Path
from typing import List
from urllib.parse import parse_qsl, urlencode, urlparse, urlunparse

from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


def _to_asyncpg(url: str) -> str:
    """Normalize a Postgres URL to the asyncpg driver."""
    if not url:
        return url
    if url.startswith("postgresql+asyncpg://"):
        return url
    if url.startswith("postgres://"):
        url = "postgresql://" + url[len("postgres://") :]
    if url.startswith("postgresql://"):
        return "postgresql+asyncpg://" + url[len("postgresql://") :]
    return url


def _to_psycopg(url: str) -> str:
    """Normalize a Postgres URL to the psycopg2 driver (used by Alembic)."""
    if not url:
        return url
    if url.startswith("postgresql+psycopg2://"):
        return url
    if url.startswith("postgresql+asyncpg://"):
        url = "postgresql://" + url[len("postgresql+asyncpg://") :]
    if url.startswith("postgres://"):
        url = "postgresql://" + url[len("postgres://") :]
    if url.startswith("postgresql://"):
        return "postgresql+psycopg2://" + url[len("postgresql://") :]
    return url


# Query params asyncpg doesn't understand. We strip them from the URL but remember
# any sslmode hint so connect_args can do the right thing.
_ASYNCPG_INCOMPAT_KEYS = {"sslmode", "channel_binding", "options", "application_name"}


def _strip_asyncpg_incompat(url: str) -> tuple[str, dict[str, str]]:
    parsed = urlparse(url)
    qs = parse_qsl(parsed.query, keep_blank_values=True)
    kept = [(k, v) for k, v in qs if k.lower() not in _ASYNCPG_INCOMPAT_KEYS]
    stripped = {k.lower(): v for k, v in qs if k.lower() in _ASYNCPG_INCOMPAT_KEYS}
    new_query = urlencode(kept)
    return urlunparse(parsed._replace(query=new_query)), stripped


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=str(Path(__file__).resolve().parents[2] / ".env"),
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
    )

    # Server
    PORT: int = 8080
    ENV: str = "development"
    LOG_LEVEL: str = "INFO"

    # Database — accept either DATABASE_URL or SUPABASE_DATABASE_URL
    DATABASE_URL: str = ""
    SUPABASE_DATABASE_URL: str = ""
    SUPABASE_URL: str = ""
    SUPABASE_ANON_KEY: str = ""

    # Auth
    SECRET_KEY: str = ""
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7
    ALLOW_REGISTRATION: bool = False

    # CORS
    CORS_ORIGINS: str = "http://localhost:3000,http://localhost:5173"

    # Static
    STATIC_URL: str = "/api/static"

    # Optional
    # OPENAI_API_KEY: str | None = None
    OPENROUTER_API_KEY: str | None = None
    GROQ_API_KEY: str | None = None
    MICROSOFT_DESIGNER_API_KEY: str | None = None
    # HUGGINGFACE_API_KEY: str | None = None

    PINTEREST_CLIENT_ID: str = "your_app_id_here"
    PINTEREST_CLIENT_SECRET: str = "your_app_secret_here"
    PINTEREST_REDIRECT_URI: str = "https://api.yourdomain.com/api/v1/pinterest/callback"

    # For token encryption (generate with: openssl rand -hex 32)
    TOKEN_ENCRYPTION_KEY: str = ""

    @field_validator("CORS_ORIGINS")
    @classmethod
    def _trim_csv(cls, v: str) -> str:
        return v.strip()

    @property
    def cors_origin_list(self) -> List[str]:
        return [o.strip() for o in self.CORS_ORIGINS.split(",") if o.strip()]

    @property
    def raw_database_url(self) -> str:
        # Prefer the Supabase URL when available — Replit auto-injects DATABASE_URL
        # for the built-in Helium DB, which we explicitly opted out of.
        return self.SUPABASE_DATABASE_URL or self.DATABASE_URL

    @property
    def async_database_url(self) -> str:
        url, _ = _strip_asyncpg_incompat(_to_asyncpg(self.raw_database_url))
        return url

    @property
    def asyncpg_connect_args(self) -> dict:
        """Extra connect_args for asyncpg, derived from URL hints.

        - PgBouncer / Supabase pooler doesn't support prepared statements → cache off.
        - Honour `sslmode=require` (and friends) by enabling TLS.
        """
        _, stripped = _strip_asyncpg_incompat(_to_asyncpg(self.raw_database_url))
        args: dict = {
            "statement_cache_size": 0,
            "prepared_statement_cache_size": 0,
        }
        sslmode = stripped.get("sslmode", "").lower()
        if sslmode == "require":
            args["ssl"] = "require"
        elif sslmode in {"verify-ca", "verify-full"}:
            args["ssl"] = True
        return args

    @property
    def sync_database_url(self) -> str:
        # psycopg2 understands sslmode=, so leave the query string as-is.
        return _to_psycopg(self.raw_database_url)


@lru_cache(maxsize=1)
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
