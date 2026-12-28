from __future__ import annotations

import secrets

from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.responses import RedirectResponse
from sqlalchemy import desc, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.affiliate_link import AffiliateLink
from app.models.user import User
from app.schemas.affiliate import AffiliateLinkCreate, AffiliateLinkOut, AffiliateStat
from app.utils.deps import db_session, require_admin
from app.utils.slugify import make_slug

router = APIRouter(prefix="/affiliates", tags=["affiliates"])


async def _slug_taken(db: AsyncSession, slug: str) -> bool:
    return (
        await db.execute(select(AffiliateLink.id).where(AffiliateLink.cloaked_slug == slug))
    ).first() is not None


def _random_slug() -> str:
    return secrets.token_urlsafe(6).rstrip("-_").lower()


@router.get("", response_model=list[AffiliateLinkOut], summary="List affiliate links")
async def list_links(
    db: AsyncSession = Depends(db_session),
    _user: User = Depends(require_admin),
):
    rows = (
        await db.execute(select(AffiliateLink).order_by(desc(AffiliateLink.created_at)))
    ).scalars().all()
    return rows


@router.post(
    "",
    response_model=AffiliateLinkOut,
    status_code=status.HTTP_201_CREATED,
    summary="Create an affiliate link with auto-cloaked slug",
)
async def create_link(
    payload: AffiliateLinkCreate,
    db: AsyncSession = Depends(db_session),
    _user: User = Depends(require_admin),
):
    desired = payload.cloaked_slug or make_slug(payload.product_name) or _random_slug()
    slug = desired
    while await _slug_taken(db, slug):
        slug = f"{desired}-{_random_slug()[:4]}"

    link = AffiliateLink(
        niche_id=payload.niche_id,
        post_id=payload.post_id,
        product_name=payload.product_name,
        original_url=str(payload.original_url),
        cloaked_slug=slug,
        disclosure_text=payload.disclosure_text,
        is_active=payload.is_active,
    )
    db.add(link)
    await db.commit()
    await db.refresh(link)
    return link


@router.get("/stats", response_model=list[AffiliateStat], summary="Click analytics per link")
async def stats(
    db: AsyncSession = Depends(db_session),
    _user: User = Depends(require_admin),
):
    rows = (
        await db.execute(
            select(
                AffiliateLink.cloaked_slug,
                AffiliateLink.product_name,
                AffiliateLink.click_count,
            ).order_by(desc(AffiliateLink.click_count))
        )
    ).all()
    return [
        AffiliateStat(cloaked_slug=r[0], product_name=r[1], click_count=r[2]) for r in rows
    ]


@router.get("/go/{cloaked_slug}", summary="Redirect to original URL and increment click_count")
async def go(cloaked_slug: str, db: AsyncSession = Depends(db_session)):
    link = (
        await db.execute(
            select(AffiliateLink).where(
                AffiliateLink.cloaked_slug == cloaked_slug,
                AffiliateLink.is_active.is_(True),
            )
        )
    ).scalar_one_or_none()
    if not link:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="link not found")
    link.click_count = (link.click_count or 0) + 1
    await db.commit()
    return RedirectResponse(url=link.original_url, status_code=status.HTTP_302_FOUND)
