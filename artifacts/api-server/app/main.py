from __future__ import annotations

from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles

from app.api.v1.api import api_router
from app.core.config import settings
from app.core.logging import configure_logging, get_logger
from app.db.session import engine

configure_logging()
log = get_logger("app.main")

STATIC_DIR = Path(__file__).resolve().parent.parent / "static"
STATIC_DIR.mkdir(parents=True, exist_ok=True)
(STATIC_DIR / "uploads").mkdir(exist_ok=True)
(STATIC_DIR / "pins").mkdir(exist_ok=True)


@asynccontextmanager
async def lifespan(app: FastAPI):
    log.info("starting api env=%s", settings.ENV)
    yield
    log.info("stopping api; disposing db engine")
    await engine.dispose()


app = FastAPI(
    title="Niche Bloom API",
    version="2.0.0",
    description="FastAPI backend for the Niche Bloom multi-niche blogging platform.",
    docs_url="/api/docs",
    redoc_url="/api/redoc",
    openapi_url="/api/openapi.json",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(api_router, prefix="/api/v1")
app.mount("/api/static", StaticFiles(directory=str(STATIC_DIR)), name="static")


@app.get("/api/healthz", tags=["utility"], summary="Liveness probe")
async def healthz() -> JSONResponse:
    return JSONResponse({"ok": True})


@app.get("/api", tags=["utility"], summary="API index")
async def index() -> JSONResponse:
    return JSONResponse(
        {
            "name": "Niche Bloom API",
            "version": app.version,
            "docs": "/api/docs",
            "openapi": "/api/openapi.json",
            "health": "/api/v1/health",
        }
    )
