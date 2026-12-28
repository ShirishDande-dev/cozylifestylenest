import io

import pytest
from PIL import Image

from app.utils.image_processor import (
    ALLOWED_MIME,
    MAX_BYTES,
    render_variants,
    validate_upload,
)


def test_validate_upload_rejects_unknown_mime():
    with pytest.raises(ValueError):
        validate_upload("application/pdf", 100)


def test_validate_upload_rejects_oversize():
    with pytest.raises(ValueError):
        validate_upload("image/png", MAX_BYTES + 1)


def test_render_variants_writes_three_sizes(tmp_path):
    img = Image.new("RGB", (1600, 900), "navy")
    buf = io.BytesIO()
    img.save(buf, format="PNG")
    saved = render_variants(buf.getvalue(), tmp_path, "test")
    assert set(saved) == {"thumbnail", "hero", "pin"}
    for name in saved.values():
        assert (tmp_path / name).exists()


def test_allowed_mime_set():
    assert "image/png" in ALLOWED_MIME
    assert "image/jpeg" in ALLOWED_MIME
    assert "image/webp" in ALLOWED_MIME


@pytest.mark.asyncio
async def test_upload_endpoint_requires_auth(client):
    r = await client.post("/api/v1/uploads/image")
    assert r.status_code in (401, 422)
