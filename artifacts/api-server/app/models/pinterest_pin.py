from __future__ import annotations

import enum
from datetime import datetime

from sqlalchemy import DateTime, Enum, ForeignKey, Integer, String, Text, func, Column, Boolean
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base


class PinStatus(str, enum.Enum):
    scheduled = "scheduled"
    sent = "sent"
    failed = "failed"


class PinterestPin(Base):
    __tablename__ = "pinterest_pins"

    id: Mapped[int] = mapped_column(primary_key=True)
    post_id: Mapped[int] = mapped_column(
        ForeignKey("posts.id", ondelete="CASCADE"), nullable=False, index=True
    )
    pin_url: Mapped[str | None] = mapped_column(Text, nullable=True)
    pinterest_pin_id: Mapped[str | None] = mapped_column(String(120), nullable=True)
    board_name: Mapped[str | None] = mapped_column(String(255), nullable=True)
    status: Mapped[PinStatus] = mapped_column(
        Enum(PinStatus, name="pin_status"), default=PinStatus.scheduled, nullable=False
    )
    scheduled_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    pinned_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    repin_count: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )
