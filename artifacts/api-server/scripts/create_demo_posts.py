"""Create demo posts (with uploaded images) for every niche via the FastAPI REST API.

Run from the api-server container with the repo mounted:
    docker compose run --rm -v "${PWD}/scripts:/scripts:ro" api python /scripts/create_demo_posts.py

Idempotent: skips posts whose slug already exists.
"""
from __future__ import annotations

import json
import os
import sys

import httpx

API_BASE = os.getenv("API_BASE", "http://api:8080")
PUBLIC_BASE = os.getenv("PUBLIC_BASE", "http://localhost:8080")
EMAIL = os.getenv("ADMIN_EMAIL", "admin@blogempire.com")
PASSWORD = os.getenv("ADMIN_PASSWORD", "changeme123")


def unsplash(photo_id: str, w: int = 1200, h: int | None = None) -> str:
    params = f"w={w}&q=80"
    if h is not None:
        params += f"&h={h}&fit=crop"
    return f"https://images.unsplash.com/{photo_id}?{params}"


POSTS = [
    {
        "niche": "home-decor",
        "slug": "budget-living-room-refresh",
        "title": "Budget Living Room Refresh: 7 Changes Under $200",
        "description": "Warm up your living room with layered textiles, smarter lighting, and simple thrift flips that look far more expensive than they are.",
        "tags": ["living-room", "budget", "cozy decor", "home styling"],
        "seo_keyword": "budget living room refresh",
        "photo_id": "photo-1586023492125-27b2c045efd7",
        "image_alt": "Warm neutral living room with layered throws and soft lighting",
        "content": """## Start With the Lighting

The fastest way to make a living room feel expensive is to turn off the overhead light. Warm floor lamps, a dimmable table lamp, and a few battery-operated candles create instant depth for under $60.

- Swap cool bulbs for **2700K warm-white LEDs** (about $12 for a 4-pack).
- Add a thrifted brass or ceramic lamp and shade.
- Place a lamp behind the sofa to wash the wall with soft light.

## Layer Textiles, Not Furniture

You do not need a new sofa. A washable area rug in a neutral tone, two contrasting throw pillows, and a chunky knit blanket change the entire palette. Look for cream, oatmeal, terracotta, and sage so everything works together.

```pinterest-image
{
  "src": "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=1000&h=1500&fit=crop&q=80",
  "alt": "Cozy neutral living room with layered textiles and warm lighting",
  "caption": "The layered neutral look, achievable for under $200.",
  "description": "Budget living room refresh: layered textiles, warm lighting, and minimal clutter for a cozy, expensive-looking space."
}
```

## Rearrange Before You Shop

Pull the sofa 6-8 inches away from the wall, angle one chair toward the conversation area, and leave a clear path to the window. Good spacing costs nothing and immediately makes the room feel intentional.

## Finish With One Statement Piece

Choose a single anchorsuch as a vintage mirror, a large abstract print, or a tall plant in a woven basket. One bold element beats five small decorations every time.
""",
    },
    {
        "niche": "home-decor",
        "slug": "small-apartment-kitchen-organization",
        "title": "Small Apartment Kitchen Organization That Actually Sticks",
        "description": "A renter-friendly system for tiny kitchens: zone your counters, use vertical space, and keep daily essentials within reach.",
        "tags": ["kitchen", "organization", "small space", "renter friendly"],
        "seo_keyword": "small apartment kitchen organization",
        "photo_id": "photo-1556909114-f6e7ad7d3136",
        "image_alt": "Bright organized kitchen with neat countertop containers",
        "content": """## Build Zones Around What You Do Daily

Divide the kitchen into four zones: **prep, cook, clean, and store**. Everything you use for one task belongs in that zone. Coffee gear next to the kettle; cutting boards and knives next to the main prep counter.

## Go Vertical Without Drilling

Tension rods, over-the-cabinet door hooks, and removable adhesive rails give you extra storage without losing your deposit. Hang mugs, lids, and light pans above the counter to free up a drawer.

## Decant Only What You Reach For

Clear jar sets look lovely, but decanting every dry good is a chore. Limit it to the five items you use every week: coffee, oats, rice, pasta, and flour. Label the jars and keep the rest in their original bags inside a bin.

```pinterest-image
{
  "src": "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=1000&h=1500&fit=crop&q=80",
  "alt": "Minimalist organized kitchen counter with labeled jars",
  "caption": "Clear counters and labeled daily essentials make a small kitchen feel twice the size.",
  "description": "Small apartment kitchen organization: renter-friendly vertical storage, counter zones, and simple jar labels."
}
```

## The One-Minute Reset

Before bed, return only the items that crossed zone lines. A one-minute reset every evening prevents the weekend deep clean entirely.
""",
    },
    {
        "niche": "budget-travel",
        "slug": "europe-on-50-dollars-a-day-guide",
        "title": "Europe on $50 a Day: A Realistic Budget Blueprint",
        "description": "How to see Europe comfortably on a small daily budget using overnight trains, supermarket picnics, free museums, and slow travel.",
        "tags": ["europe", "budget", "travel tips", "backpacking"],
        "seo_keyword": "europe on 50 dollars a day",
        "photo_id": "photo-1499856871958-5b9627545d1a",
        "image_alt": "Paris rooftops and street scene at golden hour",
        "content": """## The Daily Math

A $50 day breaks down roughly like this:

| Category | Daily cost |
| --- | --- |
| Hostel bed or budget guesthouse | $22-28 |
| Groceries + one casual meal | $14-18 |
| Local transit | $4-6 |
| Coffee / snacks / entries | $3-6 |

The trick is picking destinations where your dollars stretch further: Portugal, Poland, Czechia, Hungary, Romania, and the Balkans beat London or Switzerland by a wide margin.

## Sleep Smart, Not Cheap

Book hostels with kitchens two to three weeks ahead, and favor city-center locations over distant suburbs. Paying $4 more for a central bed saves both transit cost and an hour of your day.

## Eat Like a Local

Shop at the neighborhood market, not the square next to the landmark. A bakery breakfast, a picnic lunch, and one simple dinner out keep food costs near $15 while still letting you try regional specialties.

```pinterest-image
{
  "src": "https://images.unsplash.com/photo-1499856871958-5b9627545d1a?w=1000&h=1500&fit=crop&q=80",
  "alt": "Paris rooftops at golden hour",
  "caption": "Slow travel, picnic lunches, and free walking routes make Europe affordable.",
  "description": "Europe on $50 a day: realistic budget breakdown, hostel tips, picnic lunches, and free things to do."
}
```

## Free Days That Feel Priceless

Most European cities offer free walking routes, free museum days, and stunning public parks. Walking 8-10 km a day is both your transport and your sightseeing.
""",
    },
    {
        "niche": "budget-travel",
        "slug": "cheap-flights-secrets-that-work",
        "title": "Cheap Flights Secrets That Still Work in 2026",
        "description": "Flexible dates, nearby airports, and fare alerts: practical tactics for cutting airfare without endless browser-tab games.",
        "tags": ["flights", "budget", "travel tips", "planning"],
        "seo_keyword": "cheap flights secrets",
        "photo_id": "photo-1436491865332-7a61a109cc05",
        "image_alt": "Airplane wing above the clouds at sunset",
        "content": """## Flexibility Beats Incognito Mode

The biggest lever is not your browser, it is your calendar. Flying Tuesday to Thursday or red-eye departures can cut fares by 20-40% on the same route. Check a whole month before committing to dates.

## Search Adjacent Airports

One extra train ride can save a hundred dollars. For example, compare London Heathrow with Gatwick or Stansted, or Paris CDG with Orly and nearby Beauvais. Always add the ground-transit cost before you book.

## Set Alerts, Then Stop Searching

Pick two or three route alerts and let them run for a few weeks. Prices move constantly; alerts catch the dips without you refreshing the page every morning.

```pinterest-image
{
  "src": "https://images.unsplash.com/photo-1436491865332-7a61a109cc05?w=1000&h=1500&fit=crop&q=80",
  "alt": "Airplane wing above golden clouds",
  "caption": "Flexible dates and nearby airports are the two biggest fare savers.",
  "description": "Cheap flights secrets: flexible dates, adjacent airports, and fare alerts that actually save money."
}
```

## Watch the Baggage Rules

A $39 basic fare with a $55 carry-on fee is not a deal. Check cabin bag dimensions and personal-item rules before paying; backpacking with one small bag keeps every airline option open.
""",
    },
    {
        "niche": "meal-prep",
        "slug": "weekly-meal-prep-beginner-roadmap",
        "title": "The Beginner's Roadmap to Weekly Meal Prep",
        "description": "A two-hour Sunday system with a grocery list formula, safe storage rules, and five mix-and-match meals for your first week.",
        "tags": ["beginner", "meal prep", "batch cooking", "weekly planning"],
        "seo_keyword": "weekly meal prep beginner guide",
        "photo_id": "photo-1547592180-85f173990554",
        "image_alt": "Colorful meal prep bowls with grains and fresh vegetables",
        "content": """## The Two-Hour Sunday Formula

1. **Pick two proteins** (chicken thighs and chickpeas), **two grains** (rice and quinoa), and **three vegetables** (broccoli, peppers, spinach).
2. **Cook the grains first** while the oven preheats for the proteins.
3. **Roast everything on two sheet pans** at 425F for 20-25 minutes.
4. **Portion into 5 containers** and add one fresh element (herbs, lemon, or sauce) on the day you eat.

That is 10 lunches or 5 lunch-and-dinner pairs from one grocery run.

## The Grocery Formula

Shop by category rather than recipe so leftovers mix naturally:

- Protein: 2-3 lbs chicken, 2 cans chickpeas, eggs
- Grains: 2 cups dry rice, 1 cup dry quinoa
- Vegetables: broccoli, bell peppers, sweet potatoes, spinach
- Flavor: olive oil, lemon, garlic, paprika, one favorite sauce

## Storage and Safety

Cool cooked food quickly and refrigerate within two hours. Most cooked meals keep **3-4 days** in the fridge; freeze any portions you plan to eat in week two. Keep sauces separate so textures stay fresh.

```pinterest-image
{
  "src": "https://images.unsplash.com/photo-1547592180-85f173990554?w=1000&h=1500&fit=crop&q=80",
  "alt": "Five colorful grain and vegetable meal prep bowls",
  "caption": "Two sheet pans, two grains, and five containers = a full week of lunches.",
  "description": "Weekly meal prep for beginners: two-hour Sunday system, grocery formula, and safe storage tips."
}
```

## Make It Taste Different Every Day

One base, three sauces: lemon-garlic, sesame-ginger, and smoky paprika yogurt. Rotating the sauce makes the same bowl feel like a brand-new meal.
""",
    },
    {
        "niche": "meal-prep",
        "slug": "high-protein-meal-prep-on-a-budget",
        "title": "High-Protein Meal Prep on a Budget: 5 lunches for $25",
        "description": "Affordable protein staples, smart batch-cooking order, and five filling containers that keep you full without pricey supplements.",
        "tags": ["high-protein", "budget", "lunch", "meal prep"],
        "seo_keyword": "high protein meal prep on a budget",
        "photo_id": "photo-1532550907401-a500c9a57435",
        "image_alt": "High-protein meal prep with chicken, eggs, and greens",
        "content": """## Cheapest Protein Per Serving

You do not need steak or expensive shakes. These staples deliver 20-35g of protein per serving for roughly $1-2:

- Chicken thighs (bone-in, skinless)
- Eggs and egg whites
- Canned tuna and sardines
- Lentils, chickpeas, and black beans
- Plain Greek yogurt and cottage cheese

## The $25 Grocery List

| Item | Approx. cost |
| --- | --- |
| 2 lbs chicken thighs | $7 |
| 1 dozen eggs | $3 |
| 2 cans chickpeas + 1 lb lentils | $5 |
| Frozen mixed vegetables | $3 |
| 2 cups dry brown rice | $2 |
| Greek yogurt + lemon + spices | $5 |

## Cook Once, Assemble Five Ways

Roast the chicken with paprika and garlic, hard-boil six eggs, cook the lentils, and steam the frozen vegetables. Then build: chicken-and-rice bowls, chickpea salad containers, egg-and-greens breakfast boxes, lentil stew jars, and a yogurt-berry snack pack.

```pinterest-image
{
  "src": "https://images.unsplash.com/photo-1532550907401-a500c9a57435?w=1000&h=1500&fit=crop&q=80",
  "alt": "High-protein chicken and grain meal prep bowls",
  "caption": "Five high-protein lunches for about $25 using pantry staples.",
  "description": "High-protein meal prep on a budget: five filling lunches for $25 with chicken, eggs, lentils, and chickpeas."
}
```

## Keep It Interesting

Add a different spice blend to each container: taco, Italian herbs, curry, or smoked paprika. Same ingredients, completely different meals.
""",
    },
]


def main() -> None:
    with httpx.Client(base_url=API_BASE, timeout=60.0) as client:
        token_res = client.post(
            "/api/v1/auth/login",
            data={"username": EMAIL, "password": PASSWORD},
        )
        token_res.raise_for_status()
        headers = {"Authorization": f"Bearer {token_res.json()['access_token']}"}

        niches = {n["slug"]: n for n in client.get("/api/v1/niches").json()}
        existing = {
            p["slug"]
            for p in client.get("/api/v1/posts", params={"page_size": 100}).json()["items"]
        }

        for spec in POSTS:
            if spec["slug"] in existing:
                print(f"SKIP {spec['slug']} (already exists)")
                continue

            niche = niches[spec["niche"]]
            public_photo = unsplash(spec["photo_id"])
            pin_photo = unsplash(spec["photo_id"], w=1000, h=1500)

            img_res = httpx.get(public_photo, timeout=60.0, follow_redirects=True)
            img_res.raise_for_status()

            up_res = client.post(
                "/api/v1/uploads/image",
                headers=headers,
                files={"file": ("cover.jpg", img_res.content, "image/jpeg")},
            )
            up_res.raise_for_status()
            urls = up_res.json()["urls"]
            cover_url = f"{PUBLIC_BASE}{urls['hero']}"

            payload = {
                "niche_id": niche["id"],
                "slug": spec["slug"],
                "title": spec["title"],
                "description": spec["description"],
                "content": spec["content"],
                "cover_image_url": cover_url,
                "pinterest_image_url": pin_photo,
                "seo_keyword": spec["seo_keyword"],
                "meta_description": spec["description"][:160],
                "tags": spec["tags"],
                "status": "published",
            }
            post_res = client.post("/api/v1/posts", headers=headers, json=payload)
            if post_res.status_code != 201:
                print(f"FAILED {spec['slug']}: {post_res.status_code} {post_res.text}", file=sys.stderr)
                sys.exit(1)
            created = post_res.json()
            print(
                f"CREATED [{spec['niche']}] {created['slug']} "
                f"cover={cover_url} pin={pin_photo}"
            )


if __name__ == "__main__":
    main()
