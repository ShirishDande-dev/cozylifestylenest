import pytest


@pytest.mark.asyncio
async def test_affiliate_redirect_404(client):
    r = await client.get("/api/v1/affiliates/go/does-not-exist", follow_redirects=False)
    assert r.status_code == 404


@pytest.mark.asyncio
async def test_affiliate_list_requires_admin(client):
    r = await client.get("/api/v1/affiliates")
    assert r.status_code == 401
