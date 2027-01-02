
"""Vercel ASGI entrypoint for The Daily Curator FastAPI backend.

Vercel's FastAPI detector looks for a top-level ``app`` in the project-root
``main.py``. The real application lives in ``artifacts/api-server/app/main.py``,
so expose it here without changing Docker/local development behavior.
"""
from __future__ import annotations

import sys
from pathlib import Path

API_ROOT = Path(__file__).resolve().parent / "artifacts" / "api-server"
if str(API_ROOT) not in sys.path:
    sys.path.insert(0, str(API_ROOT))

from app.main import app  # noqa: E402

__all__ = ["app"]
