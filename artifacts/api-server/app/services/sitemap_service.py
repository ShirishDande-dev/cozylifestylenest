from __future__ import annotations

from datetime import datetime, timezone
from xml.etree.ElementTree import Element, SubElement, tostring

from app.models.post import Post


def build_sitemap_xml(posts: list[Post], base_url: str) -> bytes:
    urlset = Element("urlset", xmlns="http://www.sitemaps.org/schemas/sitemap/0.9")
    for post in posts:
        url = SubElement(urlset, "url")
        SubElement(url, "loc").text = f"{base_url.rstrip('/')}/posts/{post.slug}"
        last = post.updated_at or post.published_at or post.created_at
        if last is None:
            last = datetime.now(timezone.utc)
        if last.tzinfo is None:
            last = last.replace(tzinfo=timezone.utc)
        SubElement(url, "lastmod").text = last.date().isoformat()
        SubElement(url, "changefreq").text = "weekly"
        SubElement(url, "priority").text = "0.7"
    return b'<?xml version="1.0" encoding="UTF-8"?>\n' + tostring(urlset, encoding="utf-8")
