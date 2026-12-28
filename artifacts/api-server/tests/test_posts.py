import pytest


@pytest.mark.asyncio
async def test_list_posts_public(client):
    r = await client.get("/api/v1/posts")
    assert r.status_code == 200
    body = r.json()
    assert "items" in body and "total" in body


@pytest.mark.asyncio
async def test_create_post_requires_auth(client):
    r = await client.post(
        "/api/v1/posts",
        json={"niche_id": 1, "title": "x", "content": "hello"},
    )
    assert r.status_code == 401
