# /backend/app/schemas/pinterest.py
from __future__ import annotations

from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field, HttpUrl

from app.models.pinterest_pin import PinStatus


# -----------------------------------------------------------------------------
# Pinterest OAuth / Connection
# -----------------------------------------------------------------------------
class PinterestAuthUrlResponse(BaseModel):
    auth_url: str


class PinterestCallbackResponse(BaseModel):
    status: str
    expires_in: int


# -----------------------------------------------------------------------------
# Pin Generation (2:3 image creation — internal, no Pinterest API call yet)
# -----------------------------------------------------------------------------
class GeneratePinRequest(BaseModel):
    post_id: int
    title: str | None = None  # Optional override; otherwise uses post.title
    description: str | None = None  # For prompt enhancement
    style: str | None = None  # Optional image style


class GeneratePinResponse(BaseModel):
    pin_image_url: str  # URL to the generated 1000x1500 image in /static/pins/


# -----------------------------------------------------------------------------
# Pin Scheduling / Posting to Pinterest API v5
# -----------------------------------------------------------------------------
class SchedulePinRequest(BaseModel):
    post_id: int
    board_name: str = Field(..., description="Name of the Pinterest board (we look up the ID via API)")
    scheduled_time: datetime | None = None  # If null, post immediately
    pin_url: str | None = None  # If you already generated the pin image URL externally


class SchedulePinResponse(BaseModel):
    pin_id: str
    url: str | None = None
    status: str  # "posted" | "scheduled"


# -----------------------------------------------------------------------------
# Pinterest Board (from Pinterest API v5)
# -----------------------------------------------------------------------------
class PinterestBoardOut(BaseModel):
    id: str
    name: str
    description: str | None = None
    url: str | None = None


class BoardListResponse(BaseModel):
    boards: list[PinterestBoardOut]


# -----------------------------------------------------------------------------
# Pin Record (from our database — matches your existing PinOut)
# -----------------------------------------------------------------------------
class PinOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    post_id: int
    board_name: str | None = None
    pin_url: str | None = None  # URL to the generated pin image
    status: PinStatus
    scheduled_at: datetime | None = None
    pinned_at: datetime | None = None
    repin_count: int
    created_at: datetime


class PinListResponse(BaseModel):
    items: list[PinOut]
    total: int