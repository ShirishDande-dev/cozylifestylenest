from __future__ import annotations

from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import and_, func, or_, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.niche import Niche
from app.models.post import Post, PostStatus
from app.models.user import User
from app.schemas.common import Page
from app.schemas.post import PostCreate, PostOut, PostSummary, PostUpdate, ScheduleRequest
from app.utils.deps import db_session, get_current_user, require_admin, require_editor
from app.utils.read_time import estimate_read_time_minutes
from app.utils.slugify import unique_slug

router = APIRouter(prefix="/posts", tags=["posts"])


async def _slug_taken(db: AsyncSession, slug: str) -> bool:
    return (await db.execute(select(Post.id).where(Post.slug == slug))).first() is not None


async def _get_post_or_404(db: AsyncSession, slug: str, allow_deleted: bool = False) -> Post:
    stmt = select(Post).where(Post.slug == slug)
    if not allow_deleted:
        stmt = stmt.where(Post.deleted_at.is_(None))
    post = (await db.execute(stmt)).scalar_one_or_none()
    if not post:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="post not found")
    return post


@router.get("", response_model=Page[PostSummary], summary="List posts (filterable)")
async def list_posts(
    niche_slug: str | None = Query(None, description="Filter by niche slug"),
    status_filter: PostStatus | None = Query(None, alias="status"),
    tag: str | None = Query(None, description="Filter by tag (any-match)"),
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    db: AsyncSession = Depends(db_session),
):
    filters = [Post.deleted_at.is_(None)]
    if status_filter is None:
        filters.append(Post.status == PostStatus.published)
    else:
        filters.append(Post.status == status_filter)
    if niche_slug:
        niche_row = (
            await db.execute(select(Niche.id).where(Niche.slug == niche_slug))
        ).first()
        if not niche_row:
            return Page[PostSummary](items=[], total=0, page=page, page_size=page_size)
        filters.append(Post.niche_id == niche_row[0])
    if tag:
        filters.append(Post.tags.any(tag))

    total = (await db.execute(select(func.count(Post.id)).where(and_(*filters)))).scalar_one()
    rows = (
        await db.execute(
            select(Post)
            .where(and_(*filters))
            .order_by(Post.published_at.desc().nullslast(), Post.created_at.desc())
            .offset((page - 1) * page_size)
            .limit(page_size)
        )
    ).scalars().all()
    return Page[PostSummary](items=rows, total=total, page=page, page_size=page_size)


@router.get("/drafts", response_model=Page[PostSummary], summary="List draft posts (auth)")
async def list_drafts(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    db: AsyncSession = Depends(db_session),
    _user: User = Depends(require_editor),
):
    filters = [Post.deleted_at.is_(None), Post.status == PostStatus.draft]
    total = (await db.execute(select(func.count(Post.id)).where(and_(*filters)))).scalar_one()
    rows = (
        await db.execute(
            select(Post)
            .where(and_(*filters))
            .order_by(Post.updated_at.desc())
            .offset((page - 1) * page_size)
            .limit(page_size)
        )
    ).scalars().all()
    return Page[PostSummary](items=rows, total=total, page=page, page_size=page_size)


@router.get("/{slug}", response_model=PostOut, summary="Get a single post by slug")
async def get_post(slug: str, db: AsyncSession = Depends(db_session)):
    post = await _get_post_or_404(db, slug)
    post.view_count = (post.view_count or 0) + 1
    await db.commit()
    await db.refresh(post)
    return post


@router.post(
    "", response_model=PostOut, status_code=status.HTTP_201_CREATED, summary="Create a post"
)
async def create_post(
    payload: PostCreate,
    db: AsyncSession = Depends(db_session),
    user: User = Depends(require_editor),
):
    niche_exists = (
        await db.execute(select(Niche.id).where(Niche.id == payload.niche_id))
    ).first()
    if not niche_exists:
        raise HTTPException(status_code=400, detail="niche_id does not exist")

    slug = await unique_slug(payload.slug or payload.title, lambda s: _slug_taken(db, s))
    now = datetime.now(timezone.utc)

    published_at = now if payload.status == PostStatus.published else None
    scheduled_at = payload.scheduled_at if payload.status == PostStatus.scheduled else None

    post = Post(
        slug=slug,
        niche_id=payload.niche_id,
        title=payload.title,
        description=payload.description,
        content=payload.content or "",
        cover_image_url=payload.cover_image_url,
        pinterest_image_url=payload.pinterest_image_url,
        seo_keyword=payload.seo_keyword,
        meta_description=payload.meta_description,
        tags=list(payload.tags),
        affiliate_links=list(payload.affiliate_links),
        status=payload.status,
        published_at=published_at,
        scheduled_at=scheduled_at,
        read_time=estimate_read_time_minutes(payload.content or ""),
        author_id=payload.author_id or user.id,
    )
    db.add(post)
    await db.commit()
    await db.refresh(post)
    return post


@router.put("/{slug}", response_model=PostOut, summary="Update a post")
async def update_post(
    slug: str,
    payload: PostUpdate,
    db: AsyncSession = Depends(db_session),
    _user: User = Depends(require_editor),
):
    post = await _get_post_or_404(db, slug)
    data = payload.model_dump(exclude_unset=True)
    for field, value in data.items():
        setattr(post, field, value)
    if "content" in data:
        post.read_time = estimate_read_time_minutes(post.content or "")
    if data.get("status") == PostStatus.published and post.published_at is None:
        post.published_at = datetime.now(timezone.utc)
    await db.commit()
    await db.refresh(post)
    return post


@router.delete(
    "/{slug}", status_code=status.HTTP_204_NO_CONTENT, summary="Soft-delete a post"
)
async def delete_post(
    slug: str,
    db: AsyncSession = Depends(db_session),
    _user: User = Depends(require_admin),
):
    post = await _get_post_or_404(db, slug)
    post.deleted_at = datetime.now(timezone.utc)
    await db.commit()


@router.post("/{slug}/publish", response_model=PostOut, summary="Publish a post")
async def publish_post(
    slug: str,
    db: AsyncSession = Depends(db_session),
    _user: User = Depends(require_editor),
):
    post = await _get_post_or_404(db, slug)
    post.status = PostStatus.published
    post.published_at = post.published_at or datetime.now(timezone.utc)
    post.scheduled_at = None
    await db.commit()
    await db.refresh(post)
    return post


@router.post("/{slug}/schedule", response_model=PostOut, summary="Schedule a post")
async def schedule_post(
    slug: str,
    payload: ScheduleRequest,
    db: AsyncSession = Depends(db_session),
    _user: User = Depends(require_editor),
):
    when = payload.scheduled_at
    if when.tzinfo is None:
        when = when.replace(tzinfo=timezone.utc)
    if when <= datetime.now(timezone.utc):
        raise HTTPException(status_code=400, detail="scheduled_at must be in the future")
    post = await _get_post_or_404(db, slug)
    post.status = PostStatus.scheduled
    post.scheduled_at = when
    await db.commit()
    await db.refresh(post)
    return post


@router.get(
    "/{slug}/related", response_model=list[PostSummary], summary="Get 3 related posts"
)
async def related_posts(slug: str, db: AsyncSession = Depends(db_session)):
    post = await _get_post_or_404(db, slug)
    rows = (
        await db.execute(
            select(Post)
            .where(
                Post.id != post.id,
                Post.niche_id == post.niche_id,
                Post.status == PostStatus.published,
                Post.deleted_at.is_(None),
            )
            .order_by(Post.published_at.desc().nullslast(), Post.created_at.desc())
            .limit(3)
        )
    ).scalars().all()
    return rows
