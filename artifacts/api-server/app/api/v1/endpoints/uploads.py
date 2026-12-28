from __future__ import annotations

import secrets
from pathlib import Path

import aiofiles
from fastapi import APIRouter, Depends, File, HTTPException, UploadFile, status

from app.core.config import settings
from app.models.user import User
from app.schemas.upload import UploadResponse
from app.utils.deps import require_editor
from app.utils.image_processor import MAX_BYTES, render_variants, validate_upload

router = APIRouter(prefix="/uploads", tags=["uploads"])

# Resolved relative to the app package so it matches app.main's STATIC_DIR
# (/app/static/uploads inside Docker, bind-mounted to ./static on the host).
UPLOAD_DIR = Path(__file__).resolve().parents[4] / "static" / "uploads"


@router.post(
    "/image",
    response_model=UploadResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Upload an image; returns thumbnail/hero/pin URLs",
)
async def upload_image(
    file: UploadFile = File(...),
    _user: User = Depends(require_editor),
):
    UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

    content = await file.read()
    if len(content) == 0:
        raise HTTPException(status_code=400, detail="empty file")
    if len(content) > MAX_BYTES:
        raise HTTPException(status_code=413, detail=f"image exceeds {MAX_BYTES} bytes")

    try:
        validate_upload(file.content_type, len(content))
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    base = secrets.token_hex(8)
    saved = render_variants(content, UPLOAD_DIR, base)

    # Persist the original too (small file, useful for re-processing)
    suffix = ".jpg" if (file.content_type or "").endswith("jpeg") else ".png"
    original_name = f"{base}-original{suffix}"
    async with aiofiles.open(UPLOAD_DIR / original_name, "wb") as f:
        await f.write(content)

    base_url = f"{settings.STATIC_URL}/uploads"
    urls = {name: f"{base_url}/{filename}" for name, filename in saved.items()}
    urls["original"] = f"{base_url}/{original_name}"
    return UploadResponse(filename=base, urls=urls)
