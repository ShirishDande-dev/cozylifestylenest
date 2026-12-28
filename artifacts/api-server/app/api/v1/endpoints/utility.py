from __future__ import annotations

from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, Request
from fastapi.responses import Response
from feedgen.feed import FeedGenerator
from sqlalchemy import select, text
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.niche import Niche
from app.models.post import Post, PostStatus
from app.services.sitemap_service import build_sitemap_xml
from app.utils.deps import db_session

router = APIRouter(tags=["utility"])


def _base_url(req: Request) -> str:
    return f"{req.url.scheme}://{req.url.netloc}"


@router.get("/health", summary="Health check + DB connectivity")
async def health(db: AsyncSession = Depends(db_session)):
    db_ok = True
    try:
        await db.execute(text("SELECT 1"))
    except Exception:
        db_ok = False
    return {
        "status": "ok" if db_ok else "degraded",
        "db": "connected" if db_ok else "disconnected",
        "time": datetime.now(timezone.utc).isoformat(),
    }


@router.get("/sitemap.xml", summary="Sitemap of published posts")
async def sitemap(req: Request, db: AsyncSession = Depends(db_session)):
    rows = (
        await db.execute(
            select(Post)
            .where(Post.status == PostStatus.published, Post.deleted_at.is_(None))
            .order_by(Post.published_at.desc().nullslast())
        )
    ).scalars().all()
    body = build_sitemap_xml(rows, _base_url(req))
    return Response(content=body, media_type="application/xml")


@router.get("/rss/{niche_slug}", summary="RSS feed for a niche")
async def rss(niche_slug: str, req: Request, db: AsyncSession = Depends(db_session)):
    niche = (
        await db.execute(
            select(Niche).where(Niche.slug == niche_slug, Niche.deleted_at.is_(None))
        )
    ).scalar_one_or_none()
    if not niche:
        raise HTTPException(status_code=404, detail="niche not found")

    base = _base_url(req)
    fg = FeedGenerator()
    fg.id(f"{base}/niches/{niche.slug}")
    fg.title(niche.name)
    fg.link(href=f"{base}/niches/{niche.slug}", rel="alternate")
    fg.link(href=f"{base}/api/v1/rss/{niche.slug}", rel="self")
    fg.description(niche.description or niche.name)
    fg.language("en")

    rows = (
        await db.execute(
            select(Post)
            .where(
                Post.niche_id == niche.id,
                Post.status == PostStatus.published,
                Post.deleted_at.is_(None),
            )
            .order_by(Post.published_at.desc().nullslast())
            .limit(50)
        )
    ).scalars().all()

    for post in rows:
        fe = fg.add_entry()
        fe.id(f"{base}/posts/{post.slug}")
        fe.title(post.title)
        fe.link(href=f"{base}/posts/{post.slug}")
        fe.description(post.description or "")
        if post.published_at:
            published = post.published_at
            if published.tzinfo is None:
                published = published.replace(tzinfo=timezone.utc)
            fe.published(published)

    return Response(content=fg.rss_str(pretty=True), media_type="application/rss+xml")
