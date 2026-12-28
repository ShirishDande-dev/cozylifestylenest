"""Mock email service. Replace with SES, Postmark, Resend, etc."""
from __future__ import annotations

from app.core.logging import get_logger

log = get_logger(__name__)


async def send_welcome_email(email: str, niche_id: int | None) -> None:
    log.info("welcome_email to=%s niche_id=%s (mocked)", email, niche_id)


async def send_broadcast(
    *, recipients: list[str], subject: str, body: str, niche_id: int | None
) -> int:
    log.info(
        "broadcast subject=%r niche_id=%s recipients=%d (mocked)",
        subject, niche_id, len(recipients),
    )
    log.debug("broadcast_body=%s", body[:200])
    return len(recipients)
