from __future__ import annotations

import enum
from datetime import datetime
from typing import Any

from sqlalchemy import DateTime, Enum, ForeignKey, Integer, String, Text, func
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base


class ContentQueueStatus(str, enum.Enum):
    pending = "pending"
    processing = "processing"
    completed = "completed"
    failed = "failed"


class ContentQueueItem(Base):
    __tablename__ = "content_queue"

    id: Mapped[int] = mapped_column(primary_key=True)
    niche_id: Mapped[int] = mapped_column(
        ForeignKey("niches.id", ondelete="CASCADE"), nullable=False, index=True
    )
    keyword: Mapped[str] = mapped_column(String(255), nullable=False)
    target_word_count: Mapped[int] = mapped_column(Integer, default=1200, nullable=False)
    tone: Mapped[str] = mapped_column(String(64), default="friendly", nullable=False)

    status: Mapped[ContentQueueStatus] = mapped_column(
        Enum(ContentQueueStatus, name="content_queue_status"),
        default=ContentQueueStatus.pending,
        nullable=False,
    )

    generated_outline: Mapped[dict[str, Any] | None] = mapped_column(JSONB, nullable=True)
    generated_content: Mapped[str | None] = mapped_column(Text, nullable=True)

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )
    completed_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
