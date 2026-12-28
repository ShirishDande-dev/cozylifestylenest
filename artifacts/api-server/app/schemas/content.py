from __future__ import annotations

from datetime import datetime
from typing import Any

from pydantic import BaseModel, ConfigDict, Field

from app.models.content_queue import ContentQueueStatus


class OutlineRequest(BaseModel):
    niche_id: int
    keyword: str = Field(min_length=1, max_length=255)
    tone: str = "friendly"
    word_count: int = Field(default=1200, ge=200, le=8000)


class OutlineSection(BaseModel):
    heading: str
    points: list[str] = Field(default_factory=list)


class OutlineResponse(BaseModel):
    title: str
    intro: str
    sections: list[OutlineSection]
    cta: str = ""


class DraftRequest(BaseModel):
    queue_item_id: int
    outline: OutlineResponse | None = None


class QueueItemOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    niche_id: int
    keyword: str
    target_word_count: int
    tone: str
    status: ContentQueueStatus
    generated_outline: dict[str, Any] | None = None
    created_at: datetime
    completed_at: datetime | None = None
