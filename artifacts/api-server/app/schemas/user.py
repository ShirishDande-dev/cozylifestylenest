from __future__ import annotations

from datetime import datetime

from pydantic import BaseModel, ConfigDict, EmailStr

from app.models.user import UserRole


class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    email: EmailStr
    full_name: str | None = None
    role: UserRole
    is_active: bool
    last_login: datetime | None = None
    created_at: datetime


class UserUpdate(BaseModel):
    full_name: str | None = None
