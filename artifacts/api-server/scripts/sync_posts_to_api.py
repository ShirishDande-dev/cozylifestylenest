"""Sync published posts from a local FastAPI instance to a deployed FastAPI instance.

Uses only the public REST API. Cover URLs pointing at localhost are rewritten to
same-origin /api/static paths so the deployed frontend can serve the committed
upload images.
"""
from __future__ import annotations

import os
import sys

import httpx

LOCAL_API = os.getenv("LOCAL_API", "http://api:8080")
TARGET_API = os.getenv("TARGET_API", "https://cozylifestylenest2.vercel.app")
EMAIL = os.getenv("ADMIN_EMAIL", "admin@blogempire.com")
PASSWORD = os.getenv("ADMIN_PASSWORD", "changeme123")


def main() -> None:
    with httpx.Client(timeout=60.0) as client:
        token_res = client.post(
            f"{TARGET_API}/api/v1/auth/login",
            data={"username": EMAIL, "password": PASSWORD},
        )
        token_res.raise_for_status()
        headers = {"Authorization": f"Bearer {token_res.json()['access_token']}"}

        target_niches = {
            n["slug"]: n["id"]
            for n in client.get(f"{TARGET_API}/api/v1/niches").json()
        }
        local_niches = {
            n["id"]: n["slug"]
            for n in client.get(f"{LOCAL_API}/api/v1/niches").json()
        }
        existing = {
            p["slug"]
            for p in client.get(
                f"{TARGET_API}/api/v1/posts", params={"page_size": 100}
            ).json()["items"]
        }
        local_posts = client.get(
            f"{LOCAL_API}/api/v1/posts", params={"page_size": 100}
        ).json()["items"]

        created = 0
        for p in local_posts:
            if p["slug"] in existing:
                print(f"SKIP {p['slug']} (already on target)")
                continue
            niche_slug = local_niches[p["niche_id"]]
            if niche_slug not in target_niches:
                print(f"SKIP {p['slug']} (niche {niche_slug} missing on target)")
                continue

            cover = (p.get("cover_image_url") or "").replace(
                "http://localhost:8080/api/static", "/api/static"
            )
            payload = {
                "niche_id": target_niches[niche_slug],
                "slug": p["slug"],
                "title": p["title"],
                "description": p.get("description") or "",
                "content": p.get("content") or "",
                "cover_image_url": cover,
                "pinterest_image_url": p.get("pinterest_image_url") or "",
                "seo_keyword": p.get("seo_keyword") or p["slug"],
                "meta_description": p.get("meta_description") or (p.get("description") or "")[:160],
                "tags": p.get("tags") or [],
                "status": "published",
            }
            res = client.post(
                f"{TARGET_API}/api/v1/posts", headers=headers, json=payload
            )
            if res.status_code != 201:
                print(
                    f"FAILED {p['slug']}: {res.status_code} {res.text}",
                    file=sys.stderr,
                )
                sys.exit(1)
            created += 1
            print(f"CREATED [{niche_slug}] {p['slug']} cover={cover}")

        print(f"DONE: created {created} posts on {TARGET_API}")


if __name__ == "__main__":
    main()
