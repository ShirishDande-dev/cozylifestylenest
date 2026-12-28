from __future__ import annotations

from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field, HttpUrl


class AffiliateLinkCreate(BaseModel):
    niche_id: int
    post_id: int | None = None
    product_name: str = Field(min_length=1, max_length=255)
    original_url: HttpUrl
    cloaked_slug: str | None = None
    disclosure_text: str | None = None
    is_active: bool = True


class AffiliateLinkOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    niche_id: int
    post_id: int | None = None
    product_name: str
    original_url: str
    cloaked_slug: str
    click_count: int
    disclosure_text: str | None = None
    is_active: bool
    created_at: datetime


class AffiliateStat(BaseModel):
    cloaked_slug: str
    product_name: str
    click_count: int
