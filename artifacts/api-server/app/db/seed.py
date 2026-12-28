# /backend/app/db/seed.py
from __future__ import annotations

import asyncio

from sqlalchemy import select

from app.core.security import hash_password
from app.db.session import SessionLocal
import app.models  # noqa: F401  (register all ORM models before mapping relationships)
from app.models.niche import Niche
from app.models.user import User, UserRole


async def seed() -> None:
    async with SessionLocal() as db:
        # Idempotent: skip if data exists
        existing = await db.execute(select(Niche).limit(1))
        if existing.scalar_one_or_none() is not None:
            print("Database already seeded. Skipping.")
            return

        # Niches
        niches = [
            Niche(
                slug="home-decor",
                name="Home Decor",
                description="Budget-friendly interior design ideas",
                is_active=True,
            ),
            Niche(
                slug="budget-travel",
                name="Budget Travel",
                description="Travel guides and tips on a budget",
                is_active=True,
            ),
            Niche(
                slug="meal-prep",
                name="Meal Prep",
                description="Weekly meal planning and batch cooking",
                is_active=True,
            ),
        ]
        db.add_all(niches)

        # Admin user (password: changeme123)
        admin = User(
            email="admin@blogempire.com",
            hashed_password=hash_password("changeme123"),
            full_name="Admin User",
            role=UserRole.admin,
            is_active=True,
        )
        db.add(admin)

        await db.commit()
        print("Seeded 3 niches and 1 admin user.")


if __name__ == "__main__":
    asyncio.run(seed())