from __future__ import annotations

from pydantic import BaseModel


class UploadResponse(BaseModel):
    filename: str
    urls: dict[str, str]
