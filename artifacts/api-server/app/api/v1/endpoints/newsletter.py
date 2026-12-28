from __future__ import annotations

from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.subscriber import Subscriber
from app.models.user import User
from app.schemas.common import Message, Page
from app.schemas.newsletter import (
    BroadcastRequest,
    SubscribeRequest,
    SubscriberOut,
    UnsubscribeRequest,
)
from app.services.email_service import send_broadcast, send_welcome_email
from app.utils.deps import db_session, require_admin

router = APIRouter(prefix="/newsletter", tags=["newsletter"])


@router.post("/subscribe", response_model=SubscriberOut, summary="Public newsletter signup")
async def subscribe(payload: SubscribeRequest, db: AsyncSession = Depends(db_session)):
    email_normalized = payload.email.lower()
    existing = (
        await db.execute(select(Subscriber).where(Subscriber.email == email_normalized))
    ).scalar_one_or_none()
    if existing:
        if existing.unsubscribed_at:
            existing.unsubscribed_at = None
            existing.niche_id = payload.niche_id
            existing.source = payload.source
        await db.commit()
        await db.refresh(existing)
        return existing

    sub = Subscriber(
        email=email_normalized,
        niche_id=payload.niche_id,
        source=payload.source,
        is_verified=True,
    )
    db.add(sub)
    await db.commit()
    await db.refresh(sub)
    await send_welcome_email(sub.email, sub.niche_id)
    return sub


@router.post("/unsubscribe", response_model=Message, summary="Unsubscribe by email")
async def unsubscribe(payload: UnsubscribeRequest, db: AsyncSession = Depends(db_session)):
    sub = (
        await db.execute(select(Subscriber).where(Subscriber.email == payload.email.lower()))
    ).scalar_one_or_none()
    if not sub:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="not subscribed")
    sub.unsubscribed_at = datetime.now(timezone.utc)
    await db.commit()
    return Message(message="unsubscribed")


@router.get(
    "/subscribers",
    response_model=Page[SubscriberOut],
    summary="List subscribers (paginated)",
)
async def list_subscribers(
    page: int = Query(1, ge=1),
    page_size: int = Query(50, ge=1, le=200),
    db: AsyncSession = Depends(db_session),
    _user: User = Depends(require_admin),
):
    total = (await db.execute(select(func.count(Subscriber.id)))).scalar_one()
    rows = (
        await db.execute(
            select(Subscriber)
            .order_by(Subscriber.subscribed_at.desc())
            .offset((page - 1) * page_size)
            .limit(page_size)
        )
    ).scalars().all()
    return Page[SubscriberOut](items=rows, total=total, page=page, page_size=page_size)


@router.post("/broadcast", response_model=Message, summary="Broadcast to subscribers (mocked)")
async def broadcast(
    payload: BroadcastRequest,
    db: AsyncSession = Depends(db_session),
    _user: User = Depends(require_admin),
):
    stmt = select(Subscriber.email).where(Subscriber.unsubscribed_at.is_(None))
    if payload.niche_id is not None:
        stmt = stmt.where(Subscriber.niche_id == payload.niche_id)
    recipients = [r[0] for r in (await db.execute(stmt)).all()]
    sent = await send_broadcast(
        recipients=recipients,
        subject=payload.subject,
        body=payload.body,
        niche_id=payload.niche_id,
    )
    return Message(message=f"queued broadcast to {sent} recipients (mock)")
