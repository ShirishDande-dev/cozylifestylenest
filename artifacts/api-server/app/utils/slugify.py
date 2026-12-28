from __future__ import annotations

from typing import Awaitable, Callable

from slugify import slugify as _slugify


def make_slug(text: str) -> str:
    return _slugify(text or "", lowercase=True, max_length=180) or "untitled"


async def unique_slug(
    base: str,
    exists: Callable[[str], Awaitable[bool]],
) -> str:
    """Return a slug guaranteed unique by an async existence check."""
    candidate = make_slug(base)
    if not await exists(candidate):
        return candidate
    i = 2
    while True:
        suffix = f"-{i}"
        attempt = (candidate[: 180 - len(suffix)] + suffix) if len(candidate) + len(suffix) > 180 else candidate + suffix
        if not await exists(attempt):
            return attempt
        i += 1
