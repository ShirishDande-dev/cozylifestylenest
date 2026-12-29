"""Runtime paths for static assets and uploads.

Locally and in Docker the app writes directly to ``artifacts/api-server/static``.
On Vercel the deployment bundle is read-only, so copy the committed static
assets once into ``/tmp`` and use that writable directory at runtime.
"""
from __future__ import annotations

import os
import shutil
from pathlib import Path

REPO_STATIC_DIR = Path(__file__).resolve().parents[2] / "static"


def _init_static_dir() -> Path:
    if os.getenv("VERCEL"):
        runtime = Path("/tmp/niche-bloom-static")
        for sub in ("uploads", "pins"):
            target = runtime / sub
            target.mkdir(parents=True, exist_ok=True)
            source = REPO_STATIC_DIR / sub
            if source.is_dir():
                for item in source.iterdir():
                    dest = target / item.name
                    if item.is_file() and not dest.exists():
                        shutil.copy2(item, dest)
        return runtime

    for sub in ("uploads", "pins"):
        (REPO_STATIC_DIR / sub).mkdir(parents=True, exist_ok=True)
    return REPO_STATIC_DIR


STATIC_DIR = _init_static_dir()
UPLOAD_DIR = STATIC_DIR / "uploads"
