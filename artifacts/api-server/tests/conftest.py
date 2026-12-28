"""Shared test fixtures.

These tests assume a clean Postgres reachable via DATABASE_URL/SUPABASE_DATABASE_URL
and that migrations have been applied (`alembic upgrade head`). They use httpx.AsyncClient
against the live FastAPI app via ASGI transport — no real network I/O.
"""
from __future__ import annotations

import asyncio
from typing import AsyncIterator

import pytest
import pytest_asyncio
from httpx import ASGITransport, AsyncClient

from app.core.config import settings
from app.main import app


@pytest.fixture(scope="session")
def event_loop():
    loop = asyncio.new_event_loop()
    yield loop
    loop.close()


@pytest_asyncio.fixture
async def client() -> AsyncIterator[AsyncClient]:
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as ac:
        yield ac


@pytest_asyncio.fixture
async def admin_token(client: AsyncClient) -> str:
    """Register (idempotently) and log in an admin. Requires ALLOW_REGISTRATION=true."""
    if not settings.ALLOW_REGISTRATION:
        pytest.skip("ALLOW_REGISTRATION=false; cannot create test admin")
    payload = {
        "email": "admin@example.com",
        "password": "supersecret123",
        "full_name": "Test Admin",
    }
    await client.post("/api/v1/auth/register", json=payload)
    r = await client.post(
        "/api/v1/auth/login",
        json={"email": payload["email"], "password": payload["password"]},
    )
    return r.json()["access_token"]
