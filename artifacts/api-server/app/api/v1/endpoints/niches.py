from __future__ import annotations

from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.niche import Niche
from app.models.post import Post, PostStatus
from app.schemas.common import Page
from app.schemas.niche import NicheCreate, NicheOut, NicheUpdate
from app.schemas.post import PostSummary
from app.utils.deps import db_session, require_admin
from app.utils.slugify import unique_slug

router = APIRouter(prefix="/niches", tags=["niches"])


async def _slug_taken(db: AsyncSession, slug: str) -> bool:
    found = await db.execute(select(Niche.id).where(Niche.slug == slug))
    return found.first() is not None


@router.get("", response_model=list[NicheOut], summary="List active niches")
async def list_niches(db: AsyncSession = Depends(db_session)):
    rows = (
        await db.execute(
            select(Niche).where(Niche.deleted_at.is_(None)).order_by(Niche.name)
        )
    ).scalars().all()
    return rows


@router.get("/{slug}", response_model=NicheOut, summary="Get a niche by slug")
async def get_niche(slug: str, db: AsyncSession = Depends(db_session)):
    niche = (
        await db.execute(select(Niche).where(Niche.slug == slug, Niche.deleted_at.is_(None)))
    ).scalar_one_or_none()
    if not niche:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="niche not found")
    return niche


@router.post(
    "", response_model=NicheOut, status_code=status.HTTP_201_CREATED, summary="Create a niche"
)
async def create_niche(
    payload: NicheCreate,
    db: AsyncSession = Depends(db_session),
    _user=Depends(require_admin),
):
    base = payload.slug or payload.name
    slug = await unique_slug(base, lambda s: _slug_taken(db, s))
    niche = Niche(
        slug=slug,
        name=payload.name,
        description=payload.description,
        brand_color=payload.brand_color,
        logo_text=payload.logo_text,
        subdomain=payload.subdomain,
        is_active=payload.is_active,
        social_links=payload.social_links,
        monetization_config=payload.monetization_config,
    )
    db.add(niche)
    await db.commit()
    await db.refresh(niche)
    return niche


@router.put("/{slug}", response_model=NicheOut, summary="Update a niche")
async def update_niche(
    slug: str,
    payload: NicheUpdate,
    db: AsyncSession = Depends(db_session),
    _user=Depends(require_admin),
):
    niche = (
        await db.execute(select(Niche).where(Niche.slug == slug, Niche.deleted_at.is_(None)))
    ).scalar_one_or_none()
    if not niche:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="niche not found")
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(niche, field, value)
    await db.commit()
    await db.refresh(niche)
    return niche


@router.delete("/{slug}", status_code=status.HTTP_204_NO_CONTENT, summary="Soft-delete a niche")
async def delete_niche(
    slug: str,
    db: AsyncSession = Depends(db_session),
    _user=Depends(require_admin),
):
    niche = (
        await db.execute(select(Niche).where(Niche.slug == slug, Niche.deleted_at.is_(None)))
    ).scalar_one_or_none()
    if not niche:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="niche not found")
    niche.deleted_at = datetime.now(timezone.utc)
    niche.is_active = False
    await db.commit()


@router.get(
    "/{slug}/posts",
    response_model=Page[PostSummary],
    summary="List published posts in a niche (paginated)",
)
async def list_niche_posts(
    slug: str,
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    db: AsyncSession = Depends(db_session),
):
    niche = (
        await db.execute(select(Niche.id).where(Niche.slug == slug, Niche.deleted_at.is_(None)))
    ).first()
    if not niche:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="niche not found")
    niche_id = niche[0]

    total = (
        await db.execute(
            select(func.count(Post.id)).where(
                Post.niche_id == niche_id,
                Post.status == PostStatus.published,
                Post.deleted_at.is_(None),
            )
        )
    ).scalar_one()

    rows = (
        await db.execute(
            select(Post)
            .where(
                Post.niche_id == niche_id,
                Post.status == PostStatus.published,
                Post.deleted_at.is_(None),
            )
            .order_by(Post.published_at.desc().nullslast(), Post.created_at.desc())
            .offset((page - 1) * page_size)
            .limit(page_size)
        )
    ).scalars().all()

    return Page[PostSummary](items=rows, total=total, page=page, page_size=page_size)
