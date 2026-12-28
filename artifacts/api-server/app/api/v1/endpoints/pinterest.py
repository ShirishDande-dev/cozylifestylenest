# /backend/app/api/v1/endpoints/pinterest.py
from __future__ import annotations

import secrets
from typing import Any
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.security import (
    calculate_pinterest_expiry,
    create_pinterest_state_token,
    decode_pinterest_state_token,
    decrypt_pinterest_token,
    encrypt_pinterest_token,
    is_pinterest_token_expired,
)
from app.utils.deps import get_current_user
from app.db.session import get_db
from app.models.pinterest_pin import PinterestPin, PinStatus
from app.models.pinterest_token import PinterestToken
from app.models.post import Post
from app.models.user import User
from app.schemas.pinterest import (
    BoardListResponse,
    GeneratePinRequest,
    GeneratePinResponse,
    PinterestAuthUrlResponse,
    PinterestCallbackResponse,
    PinterestBoardOut,
    PinOut,
    SchedulePinRequest,
    SchedulePinResponse,
)
from app.services.pinterest_service import PinterestService
from app.core.config import settings

router = APIRouter()
pinterest = PinterestService()


# =============================================================================
# Database Helper Functions
# =============================================================================

async def _require_pinterest_token(
    db: AsyncSession,
    user_id: int,
) -> PinterestToken:
    """Fetch active token or raise 404."""
    result = await db.execute(
        select(PinterestToken).where(
            PinterestToken.user_id == user_id,
            PinterestToken.is_active == True,
        )
    )
    token_record = result.scalar_one_or_none()
    if token_record is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Pinterest account not connected. Authorize via GET /pinterest/auth-url first.",
        )
    return token_record


async def save_pinterest_tokens(
    db: AsyncSession,
    state: str,
    token_payload: dict[str, Any],
) -> PinterestToken:
    """
    Decode state JWT → get user_id → encrypt tokens → upsert in DB.
    """
    # 1. Verify state and extract user
    try:
        state_data = decode_pinterest_state_token(state)
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Invalid OAuth state: {exc}",
        ) from exc

    user_id = int(state_data["sub"])

    # 2. Extract Pinterest payload
    access_token: str = token_payload["access_token"]
    refresh_token: str = token_payload.get("refresh_token", "")
    expires_in: int = token_payload.get("expires_in", 3600)
    scope: str = token_payload.get("scope", "")

    # 3. Encrypt at rest
    encrypted_access = encrypt_pinterest_token(access_token)
    encrypted_refresh = encrypt_pinterest_token(refresh_token) if refresh_token else None
    expires_at = calculate_pinterest_expiry(expires_in)

    # 4. Deactivate old tokens for this user
    old_result = await db.execute(
        select(PinterestToken).where(
            PinterestToken.user_id == user_id,
            PinterestToken.is_active == True,
        )
    )
    for old in old_result.scalars():
        old.is_active = False

    # 5. Insert new token record
    new_token = PinterestToken(
        user_id=user_id,
        access_token_encrypted=encrypted_access,
        refresh_token_encrypted=encrypted_refresh,
        token_type=token_payload.get("token_type", "bearer"),
        expires_at=expires_at,
        scope=scope,
        is_active=True,
    )
    db.add(new_token)
    await db.commit()
    await db.refresh(new_token)
    return new_token


async def update_token(
    db: AsyncSession,
    token_record_id: int,
    refreshed_payload: dict[str, Any],
) -> PinterestToken:
    """Update DB row after refresh_token exchange."""
    result = await db.execute(
        select(PinterestToken).where(PinterestToken.id == token_record_id)
    )
    token_record = result.scalar_one_or_none()
    if token_record is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Token record not found for update.",
        )

    new_access = refreshed_payload["access_token"]
    new_refresh = refreshed_payload.get("refresh_token")
    new_expires_in = refreshed_payload.get("expires_in", 3600)

    token_record.access_token_encrypted = encrypt_pinterest_token(new_access)
    if new_refresh:
        token_record.refresh_token_encrypted = encrypt_pinterest_token(new_refresh)
    token_record.expires_at = calculate_pinterest_expiry(new_expires_in)
    token_record.is_active = True

    await db.commit()
    await db.refresh(token_record)
    return token_record


async def save_pinterest_pin(
    db: AsyncSession,
    post_id: int,
    pin_data: dict[str, Any],
    board_name: str | None = None,
) -> PinterestPin:
    """Persist Pinterest API response to local DB."""
    pin = PinterestPin(
        post_id=post_id,
        pinterest_pin_id=pin_data.get("id"),
        board_name=board_name,
        pin_url=pin_data.get("link"),
        status=PinStatus.sent,
        pinned_at=datetime.now(timezone.utc),
    )
    db.add(pin)
    await db.commit()
    await db.refresh(pin)
    return pin


# =============================================================================
# API Endpoints
# =============================================================================

@router.get("/auth-url", response_model=PinterestAuthUrlResponse)
async def get_pinterest_auth_url(
    current_user: User = Depends(get_current_user),
) -> PinterestAuthUrlResponse:
    """Step 1: Get the Pinterest OAuth URL."""
    nonce = secrets.token_urlsafe(16)
    state = create_pinterest_state_token(current_user.id, nonce)
    return PinterestAuthUrlResponse(auth_url=pinterest.get_auth_url(state))


@router.get("/callback", response_model=PinterestCallbackResponse)
async def pinterest_callback(
    code: str | None = None,
    state: str | None = None,
    error: str | None = None,
    db: AsyncSession = Depends(get_db),
) -> PinterestCallbackResponse:
    """Step 2: Pinterest redirects here. Exchange code for tokens."""
    if error:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Pinterest authorization error: {error}",
        )
    if not code or not state:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Missing 'code' or 'state' from Pinterest.",
        )

    tokens = await pinterest.exchange_code(code)
    await save_pinterest_tokens(db, state, tokens)

    return PinterestCallbackResponse(
        status="connected",
        expires_in=tokens.get("expires_in", 0),
    )


@router.post("/generate-pin", response_model=GeneratePinResponse)
async def generate_pin_image(
    req: GeneratePinRequest,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> GeneratePinResponse:
    """
    Generate a 2:3 Pinterest-optimized image using Hugging Face Inference API.
    Saves to /backend/static/pins/ and stores URL in post.pinterest_image_url.
    """
    from pathlib import Path
    from app.services.content_generator import generate_pin_image
    from app.models.niche import Niche

    # Fetch post to get title and niche info
    post = (await db.execute(select(Post).where(Post.id == req.post_id))).scalar_one_or_none()
    if not post:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Post not found",
        )

    try:
        # Generate pin image using Hugging Face
        image_path = await generate_pin_image(
            title=req.title or post.title,
            description=req.description or post.description or "",
            style=req.style or "photorealistic interior design",
        )

        # Determine public URL
        if image_path.startswith("http"):
            # Already a URL
            pin_url = image_path
        else:
            # Local file path - convert to public URL
            static_dir = Path(__file__).resolve().parent.parent.parent.parent / "static"
            try:
                relative_path = Path(image_path).relative_to(static_dir)
                pin_url = f"{settings.STATIC_URL}/{relative_path.as_posix()}"
            except ValueError:
                # If not under static dir, use the path as-is
                pin_url = image_path

        # Save URL to post
        post.pinterest_image_url = pin_url
        await db.commit()
        await db.refresh(post)

        return GeneratePinResponse(pin_image_url=pin_url)
    except RuntimeError as e:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=f"Image generation service temporarily unavailable: {str(e)}",
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to generate pin image: {str(e)}",
        )


@router.post("/schedule-pin", response_model=SchedulePinResponse)
async def schedule_pin(
    req: SchedulePinRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> SchedulePinResponse:
    """
    Step 3: Post (or schedule) a Pin to Pinterest.
    Looks up board_id from board_name, refreshes token if needed, posts to API.
    """
    token_record = await _require_pinterest_token(db, current_user.id)

    # Decrypt access token
    try:
        access_token = decrypt_pinterest_token(token_record.access_token_encrypted)
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Corrupted Pinterest token. Re-authorize.",
        ) from exc

    # Auto-refresh if near expiry
    if is_pinterest_token_expired(token_record.expires_at, buffer_minutes=5):
        if not token_record.refresh_token_encrypted:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Token expired and no refresh token available. Re-authorize.",
            )
        refresh_plain = decrypt_pinterest_token(token_record.refresh_token_encrypted)
        refreshed = await pinterest.refresh_token(refresh_plain)
        updated = await update_token(db, token_record.id, refreshed)
        access_token = decrypt_pinterest_token(updated.access_token_encrypted)

    # Look up board_id from board_name via Pinterest API
    boards = await pinterest.get_boards(access_token)
    board_id = None
    for b in boards:
        if b.get("name", "").lower() == req.board_name.lower():
            board_id = b["id"]
            break

    if not board_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Pinterest board '{req.board_name}' not found.",
        )

    # Determine image URL
    image_url = req.pin_url or f"{settings.STATIC_URL}/pins/post_{req.post_id}_pin.png"

    # Build Pinterest v5 payload
    payload: dict[str, Any] = {
        "title": req.board_name,  # Or fetch post title from DB
        "description": "Pin from blog",  # Or fetch post description
        "link": f"https://yourdomain.com/posts/{req.post_id}",
        "board_id": board_id,
        "media_source": {
            "source_type": "image_url",
            "url": image_url,
        },
    }

    # Post to Pinterest
    result = await pinterest.create_pin(access_token, payload)

    # Save to DB
    await save_pinterest_pin(db, post_id=req.post_id, pin_data=result, board_name=req.board_name)

    return SchedulePinResponse(
        pin_id=result["id"],
        url=result.get("link"),
        status="posted",
    )


@router.get("/boards", response_model=BoardListResponse)
async def list_boards(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> BoardListResponse:
    """Return user's Pinterest boards for the Admin Dashboard dropdown."""
    token_record = await _require_pinterest_token(db, current_user.id)

    try:
        access_token = decrypt_pinterest_token(token_record.access_token_encrypted)
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Corrupted token.",
        ) from exc

    if is_pinterest_token_expired(token_record.expires_at, buffer_minutes=5):
        if token_record.refresh_token_encrypted:
            refresh_plain = decrypt_pinterest_token(token_record.refresh_token_encrypted)
            refreshed = await pinterest.refresh_token(refresh_plain)
            updated = await update_token(db, token_record.id, refreshed)
            access_token = decrypt_pinterest_token(updated.access_token_encrypted)
        else:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Token expired.",
            )

    raw_boards = await pinterest.get_boards(access_token)
    boards = [PinterestBoardOut(**b) for b in raw_boards]
    return BoardListResponse(boards=boards)


@router.get("/pins", response_model=list[PinOut])
async def list_pinned_posts(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> list[PinOut]:
    """List all pins created from this blog."""
    result = await db.execute(
        select(PinterestPin)
        .order_by(PinterestPin.created_at.desc())
        .limit(100)
    )
    pins = result.scalars().all()
    return [PinOut.model_validate(p) for p in pins]