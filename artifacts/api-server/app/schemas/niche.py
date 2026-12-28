from __future__ import annotations

from datetime import datetime
from typing import Any

from pydantic import BaseModel, ConfigDict, Field


class NicheBase(BaseModel):
    name: str = Field(min_length=1, max_length=160)
    description: str | None = None
    brand_color: str | None = Field(default=None, max_length=16)
    logo_text: str | None = Field(default=None, max_length=120)
    subdomain: str | None = Field(default=None, max_length=120)
    is_active: bool = True
    social_links: dict[str, Any] = Field(default_factory=dict)
    monetization_config: dict[str, Any] = Field(default_factory=dict)


class NicheCreate(NicheBase):
    slug: str | None = Field(default=None, max_length=120)


class NicheUpdate(BaseModel):
    name: str | None = None
    description: str | None = None
    brand_color: str | None = None
    logo_text: str | None = None
    subdomain: str | None = None
    is_active: bool | None = None
    social_links: dict[str, Any] | None = None
    monetization_config: dict[str, Any] | None = None


class NicheOut(NicheBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    slug: str
    created_at: datetime
    updated_at: datetime
