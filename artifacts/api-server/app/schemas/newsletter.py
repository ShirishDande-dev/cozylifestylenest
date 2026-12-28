from __future__ import annotations

from datetime import datetime

from pydantic import BaseModel, ConfigDict, EmailStr

from app.models.subscriber import SubscriberSource


class SubscribeRequest(BaseModel):
    email: EmailStr
    niche_id: int | None = None
    source: SubscriberSource = SubscriberSource.inline


class UnsubscribeRequest(BaseModel):
    email: EmailStr


class SubscriberOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    email: EmailStr
    niche_id: int | None = None
    source: SubscriberSource
    is_verified: bool
    subscribed_at: datetime
    unsubscribed_at: datetime | None = None


class BroadcastRequest(BaseModel):
    subject: str
    body: str
    niche_id: int | None = None
