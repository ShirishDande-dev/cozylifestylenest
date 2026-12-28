from __future__ import annotations

from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.content_queue import ContentQueueItem, ContentQueueStatus
from app.models.niche import Niche
from app.models.post import Post, PostStatus
from app.models.user import User
from app.schemas.content import (
    DraftRequest,
    OutlineRequest,
    OutlineResponse,
    QueueItemOut,
)
from app.schemas.post import PostOut
from app.services.content_generator import generate_outline, render_markdown_from_outline
from app.utils.deps import db_session, require_admin
from app.utils.read_time import estimate_read_time_minutes
from app.utils.slugify import unique_slug

router = APIRouter(prefix="/generate", tags=["content"])


async def _slug_taken(db: AsyncSession, slug: str) -> bool:
    return (await db.execute(select(Post.id).where(Post.slug == slug))).first() is not None


@router.post(
    "/outline",
    response_model=OutlineResponse,
    summary="Generate a structured outline using Gemini AI",
)
async def outline(
    payload: OutlineRequest,
    db: AsyncSession = Depends(db_session),
    _user: User = Depends(require_admin),
):
    niche = (
        await db.execute(select(Niche.id).where(Niche.id == payload.niche_id))
    ).first()
    if not niche:
        raise HTTPException(status_code=400, detail="niche_id does not exist")

    queue = ContentQueueItem(
        niche_id=payload.niche_id,
        keyword=payload.keyword,
        target_word_count=payload.word_count,
        tone=payload.tone,
        status=ContentQueueStatus.pending,
    )
    db.add(queue)
    await db.commit()
    await db.refresh(queue)

    try:
        outline_obj = await generate_outline(
            queue_item_id=queue.id,
            keyword=payload.keyword,
            tone=payload.tone,
            word_count=payload.word_count,
        )
        queue.generated_outline = outline_obj.model_dump()
        queue.status = ContentQueueStatus.processing
        await db.commit()
        await db.refresh(queue)
        return outline_obj
    except Exception as e:
        queue.status = ContentQueueStatus.pending
        await db.commit()
        raise HTTPException(
            status_code=500,
            detail=f"Failed to generate outline: {str(e)}"
        )


@router.post("/draft", response_model=PostOut, summary="Generate a full draft from an outline")
async def draft(
    payload: DraftRequest,
    db: AsyncSession = Depends(db_session),
    user: User = Depends(require_admin),
):
    item = (
        await db.execute(
            select(ContentQueueItem).where(ContentQueueItem.id == payload.queue_item_id)
        )
    ).scalar_one_or_none()
    if not item:
        raise HTTPException(status_code=404, detail="queue item not found")

    outline_data = (
        payload.outline.model_dump() if payload.outline else item.generated_outline
    )
    if not outline_data:
        raise HTTPException(status_code=400, detail="no outline available for this queue item")
    outline_obj = OutlineResponse.model_validate(outline_data)

    body = render_markdown_from_outline(outline_obj, item.target_word_count)
    slug = await unique_slug(outline_obj.title, lambda s: _slug_taken(db, s))

    post = Post(
        slug=slug,
        niche_id=item.niche_id,
        title=outline_obj.title,
        description=outline_obj.intro[:280],
        content=body,
        seo_keyword=item.keyword,
        meta_description=outline_obj.intro[:160],
        tags=[item.keyword],
        affiliate_links=[],
        status=PostStatus.draft,
        read_time=estimate_read_time_minutes(body),
        author_id=user.id,
    )
    db.add(post)

    item.generated_content = body
    item.status = ContentQueueStatus.completed
    item.completed_at = datetime.now(timezone.utc)

    await db.commit()
    await db.refresh(post)
    return post


@router.get("/queue", response_model=list[QueueItemOut], summary="List content queue items")
async def queue_list(
    db: AsyncSession = Depends(db_session),
    _user: User = Depends(require_admin),
):
    rows = (
        await db.execute(select(ContentQueueItem).order_by(ContentQueueItem.created_at.desc()))
    ).scalars().all()
    return rows


@router.get("/queue/{item_id}", response_model=QueueItemOut, summary="Get a queue item")
async def queue_get(
    item_id: int,
    db: AsyncSession = Depends(db_session),
    _user: User = Depends(require_admin),
):
    item = (
        await db.execute(select(ContentQueueItem).where(ContentQueueItem.id == item_id))
    ).scalar_one_or_none()
    if not item:
        raise HTTPException(status_code=404, detail="queue item not found")
    return item
