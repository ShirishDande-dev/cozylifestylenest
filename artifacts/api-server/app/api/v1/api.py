from fastapi import APIRouter

from app.api.v1.endpoints import (
    affiliates,
    auth,
    content_generator,
    newsletter,
    niches,
    pinterest,
    posts,
    uploads,
    utility,
)

api_router = APIRouter()
api_router.include_router(auth.router)
api_router.include_router(niches.router)
api_router.include_router(posts.router)
api_router.include_router(content_generator.router)
api_router.include_router(affiliates.router)
api_router.include_router(newsletter.router)
api_router.include_router(pinterest.router)
api_router.include_router(uploads.router)
api_router.include_router(utility.router)
