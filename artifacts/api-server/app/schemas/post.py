from __future__ import annotations

from datetime import datetime
from typing import Any

from pydantic import BaseModel, ConfigDict, Field

from app.models.post import PostStatus


class PostBase(BaseModel):
    title: str = Field(min_length=1, max_length=255)
    description: str | None = None
    content: str = ""
    cover_image_url: str | None = None
    pinterest_image_url: str | None = None
    seo_keyword: str | None = None
    meta_description: str | None = None
    tags: list[str] = Field(default_factory=list)
    affiliate_links: list[dict[str, Any]] = Field(default_factory=list)


class PostCreate(PostBase):
    niche_id: int
    slug: str | None = None
    status: PostStatus = PostStatus.draft
    scheduled_at: datetime | None = None
    author_id: int | None = None


class PostUpdate(BaseModel):
    title: str | None = None
    description: str | None = None
    content: str | None = None
    cover_image_url: str | None = None
    pinterest_image_url: str | None = None
    seo_keyword: str | None = None
    meta_description: str | None = None
    tags: list[str] | None = None
    affiliate_links: list[dict[str, Any]] | None = None
    status: PostStatus | None = None
    scheduled_at: datetime | None = None


class ScheduleRequest(BaseModel):
    scheduled_at: datetime


class PostOut(PostBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    slug: str
    niche_id: int
    status: PostStatus
    published_at: datetime | None = None
    scheduled_at: datetime | None = None
    created_at: datetime
    updated_at: datetime
    read_time: int
    view_count: int
    pinterest_pins_count: int
    author_id: int | None = None


class PostSummary(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    slug: str
    title: str
    description: str | None = None
    cover_image_url: str | None = None
    pinterest_image_url: str | None = None
    niche_id: int
    status: PostStatus
    published_at: datetime | None = None
    read_time: int
    tags: list[str] = Field(default_factory=list)
