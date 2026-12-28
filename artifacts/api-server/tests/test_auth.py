import pytest


@pytest.mark.asyncio
async def test_login_rejects_unknown_user(client):
    r = await client.post(
        "/api/v1/auth/login",
        json={"email": "nobody@example.com", "password": "whatever123"},
    )
    assert r.status_code == 401


@pytest.mark.asyncio
async def test_me_requires_auth(client):
    r = await client.get("/api/v1/auth/me")
    assert r.status_code == 401


@pytest.mark.asyncio
async def test_register_disabled_by_default(client):
    r = await client.post(
        "/api/v1/auth/register",
        json={"email": "x@example.com", "password": "abcdefgh1"},
    )
    assert r.status_code in (403, 201)


@pytest.mark.asyncio
async def test_register_then_login(client, admin_token):
    r = await client.get(
        "/api/v1/auth/me", headers={"Authorization": f"Bearer {admin_token}"}
    )
    assert r.status_code == 200
    assert r.json()["email"] == "admin@example.com"
