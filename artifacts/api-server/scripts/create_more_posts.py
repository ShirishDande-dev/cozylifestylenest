"""Create 4 additional published posts with uploaded images for each niche.

Run inside the api-server container:
    docker compose run --rm -v "${PWD}:/scripts:ro" api python /scripts/scripts/create_more_posts.py

Idempotent: skips slugs that already exist.
"""
from __future__ import annotations

import sys

import httpx

from create_demo_posts import API_BASE, PUBLIC_BASE, EMAIL, PASSWORD, unsplash


def pin_block(photo_id: str, alt: str, caption: str, description: str) -> str:
    import json

    data = {
        "src": unsplash(photo_id, w=1000, h=1500),
        "alt": alt,
        "caption": caption,
        "description": description,
    }
    return "```pinterest-image\n" + json.dumps(data, indent=2) + "\n```"


POSTS = [
    # ---------------- home-decor ----------------
    {
        "niche": "home-decor",
        "slug": "thrift-store-decor-upgrades",
        "title": "5 Thrift Store Decor Upgrades That Look Designer",
        "description": "Turn $15 secondhand finds into statement pieces with spray paint, new hardware, and a little patience.",
        "tags": ["diy", "budget", "thrift flips", "home styling"],
        "seo_keyword": "thrift store decor upgrades",
        "photo_id": "photo-1600585154340-be6161a56a0c",
        "alt": "Bright styled living room with thrifted accents",
        "caption": "A $20 thrift find can anchor an entire room.",
        "content": """## What to Look For

Ignore the dusty surface and focus on silhouette and solid wood. Side tables, picture frames, ceramic vases, and lamp bases are the easiest wins because a quick coat of paint or a new shade updates them completely.

## The $15 Transformation Kit

- Matte spray paint in chalk white or warm brass
- Replacement cabinet knobs or drawer pulls
- Fine-grit sandpaper and a tack cloth
- Clear matte sealer for high-touch surfaces

## Three Upgrades to Try This Weekend

1. **Spray-paint a dated lamp base** and pair it with a linen shade.
2. **Re-hardware a thrifted dresser** with brushed brass pulls for an instant designer look.
3. **Frame thrifted botanical prints** in matching oak frames and hang them as a gallery wall.

{PIN}

## Why Patience Matters

Let paint cure for a full 24 hours before styling. Rushing is the only difference between a thrift flip that looks boutique and one that looks temporary.
""",
    },
    {
        "niche": "home-decor",
        "slug": "small-bedroom-storage-ideas",
        "title": "Small Bedroom Storage Ideas That Free Up Every Inch",
        "description": "Under-bed bins, over-door racks, and smarter closet layout ideas for bedrooms with very little floor space.",
        "tags": ["bedroom", "organization", "small space", "storage"],
        "seo_keyword": "small bedroom storage ideas",
        "photo_id": "photo-1505691938895-1758d7feb511",
        "alt": "Calm small bedroom with clever storage and soft linens",
        "caption": "Clear surfaces and hidden storage make a small bedroom feel spacious.",
        "content": """## Start Under the Bed

Rolling bins with lids are the highest-return storage purchase for a small bedroom. Use them for out-of-season clothes, spare linens, and shoes so the closet stays breathable.

## Use the Back of Every Door

An over-door organizer with clear pockets holds scarves, belts, and toiletries without taking a single square foot of floor. In a rental, this is storage you can remove in minutes.

## Double Up Your Closet

A second hanging rod instantly doubles vertical capacity for shirts and trousers. Add uniform slim hangers so everything takes less width and visually calms the closet.

{PIN}

## Keep the Nightstand Minimal

One lamp, one book, and one carafe. When surfaces stay clear, even a 10x10 bedroom feels intentional rather than cramped.
""",
    },
    {
        "niche": "home-decor",
        "slug": "cozy-reading-nook-on-a-budget",
        "title": "Create a Cozy Reading Nook for Under $100",
        "description": "A corner chair, a thrifted side table, and warm light are all you need to build a favorite spot in any room.",
        "tags": ["living-room", "cozy decor", "diy", "reading nook"],
        "seo_keyword": "cozy reading nook on a budget",
        "photo_id": "photo-1522708323590-d24dbb6b0267",
        "alt": "Warm living room corner with a cozy chair and lamp",
        "caption": "One chair and one good lamp are enough to claim a corner.",
        "content": """## Claim an Unused Corner

Look for the corner beside a window or against a short wall. You need roughly 3x3 feet — less than you think — and natural light makes the space inviting all day.

## The Four-Part Formula

- **Seat:** a used armchair from a local marketplace ($30-50)
- **Light:** a warm floor lamp angled over the shoulder ($20)
- **Softness:** a washable throw and one pillow ($20)
- **Surface:** a small round side table for tea and books ($15)

## Layer for Comfort

Place a low-pile rug under the chair to define the zone, then drape a chunky blanket across one arm. Keep a small basket nearby for current reads so the nook stays tidy.

{PIN}

## Make It Yours

Add a single plant or a framed print at eye level. One personal detail turns a corner into a destination.
""",
    },
    {
        "niche": "home-decor",
        "slug": "warm-minimalist-color-palette",
        "title": "The Warm Minimalist Color Palette for Every Room",
        "description": "How to combine cream, oatmeal, terracotta, and muted olive so a small home feels calm, cohesive, and expensive.",
        "tags": ["living-room", "color palette", "home styling", "minimalist"],
        "seo_keyword": "warm minimalist color palette",
        "photo_id": "photo-1555041469-a586c61ea9bc",
        "alt": "Warm neutral living room with cream sofa and wooden accents",
        "caption": "Cream, oak, and terracotta never go out of style.",
        "content": """## The 60-30-10 Rule

Use **60% warm neutrals** (cream walls, oatmeal sofa), **30% natural texture** (oak, jute, linen), and **10% accent** (terracotta cushions, olive stems). This ratio keeps every room related without looking copy-pasted.

## Choose Undertones Carefully

Warm minimalism leans on yellow and beige undertones, not cool gray. Hold paint swatches next to your flooring in daylight before committing.

## Mix Textures, Not Colors

When the palette is restrained, texture does the heavy lifting: boucle pillows, a jute rug, a matte ceramic vase, and a woven basket create depth without visual noise.

{PIN}

## One Repeated Accent

Pick one accent color and repeat it in three places across the home — a throw in the living room, a mug in the kitchen, a print in the bedroom. That thread ties separate rooms together.
""",
    },
    # ---------------- budget-travel ----------------
    {
        "niche": "budget-travel",
        "slug": "southeast-asia-10-day-itinerary",
        "title": "Southeast Asia on a Budget: A 10-Day First-Timer Route",
        "description": "Bangkok, Chiang Mai, and northern Vietnam in ten days — with realistic daily costs, transit tips, and food to try.",
        "tags": ["asia", "budget", "itinerary", "tips"],
        "seo_keyword": "southeast asia 10 day itinerary budget",
        "photo_id": "photo-1528181304800-259b08848526",
        "alt": "Southeast Asian temple and street scene",
        "caption": "Three stops, ten days, and a budget that stays intact.",
        "content": """## The Route

- **Days 1-4: Bangkok** — temples, street food, and canal boats
- **Days 5-7: Chiang Mai** — night markets, cafes, and a day trip
- **Days 8-10: Hanoi** — old quarter, lakes, and street-food crawls

Budget flights between these cities often run $35-70 when booked a few weeks ahead.

## Daily Budget Breakdown

| Category | Typical daily cost |
| --- | --- |
| Guesthouse / hostel | $10-16 |
| Street food + one sit-down meal | $9-14 |
| Local transit | $2-5 |
| Entries and extras | $5-8 |

That puts most days around **$30-40**, leaving room for a nicer dinner or a massage.

## Eat Where the Locals Eat

A $2 bowl of pad thai or pho beats any tourist-menu restaurant. Follow the stalls with a line of locals and a high turnover — freshness is built into the queue.

{PIN}

## Pack Light for Domestic Flights

Low-cost carriers in the region charge heavily for checked bags. A 40L backpack keeps every fare option open and makes train and tuk-tuk transfers effortless.
""",
    },
    {
        "niche": "budget-travel",
        "slug": "paris-on-a-budget",
        "title": "Paris on a Budget: Free Museums, Picnics, and Passes",
        "description": "You can fall in love with Paris without paying landmark prices — here is the exact low-cost itinerary locals use.",
        "tags": ["europe", "budget", "tips", "paris"],
        "seo_keyword": "paris on a budget",
        "photo_id": "photo-1502602898657-3e91760cbb34",
        "alt": "Paris streets and architecture at golden hour",
        "caption": "Picnic lunches and neighborhood walks are the real Paris.",
        "content": """## Free First Sundays

Many Paris museums, including the Louvre, open free on the first Sunday of the month. Book a timed slot anyway — the free hours fill up fast.

## Picnic Like a Parisian

Pick up a baguette, cheese, and fruit from a neighborhood boulangerie and *épicerie* for under $8, then eat in a park or along the Seine. Avoid restaurants directly facing major monuments.

## Walk in Themes, Not Lists

Group your days by neighborhood: Le Marais one day, Saint-Germain the next, Canal Saint-Martin on the third. Walking cuts transit costs and turns the city into the attraction.

{PIN}

## Skip the Tower Lift

The view from the Trocadéro steps or the Champ de Mars is free and arguably better. Save the ticket money for a relaxed evening cafe.
""",
    },
    {
        "niche": "budget-travel",
        "slug": "how-to-find-cheap-hostels",
        "title": "How to Find Cheap Hostels That Are Actually Good",
        "description": "Read reviews like a pro, spot hidden fees, and book central beds that save money on transit and sleep.",
        "tags": ["accommodation", "budget", "tips", "hostels"],
        "seo_keyword": "how to find cheap hostels",
        "photo_id": "photo-1488085061387-422e29b40080",
        "alt": "Backpacker view from a hostel rooftop",
        "caption": "A central bed with a kitchen is worth a few extra dollars.",
        "content": """## Location Beats $5

A hostel two metro stops out can cost $5 less per night but add $6 in transit and an hour of daily friction. Filter for walkability to the center first, then compare price.

## Read the Last 20 Reviews

Ignore the glowing top reviews and check recent ones for bed bugs, noise, and locker space. One recurring complaint across recent stays is a reliable signal.

## Look for Kitchens and Free Extras

A usable kitchen saves $10-15 a day on food. Free walking tours, laundry, and linen included quietly lower the real cost of a bed.

{PIN}

## Book Direct for the Best Rate

Compare on aggregators, then check the hostel's own site. Direct bookings often waive booking fees or include a free breakfast.

## Avoid Hidden City Taxes

Some city tourist taxes are paid at check-in in cash only. Factor that into the nightly budget so the first morning is not a surprise.
""",
    },
    {
        "niche": "budget-travel",
        "slug": "backpacking-packing-list-under-40l",
        "title": "The Under-40L Backpacking Packing List",
        "description": "Everything you actually need for a month of budget travel, plus the five things you should leave at home.",
        "tags": ["tips", "packing", "budget", "backpacking"],
        "seo_keyword": "backpacking packing list 40l",
        "photo_id": "photo-1527631746610-bca00a040d60",
        "alt": "Traveler with a compact backpack on a scenic route",
        "caption": "One bag, no checked fees, total freedom.",
        "content": """## The Core List

- 40L travel backpack with a rain cover
- 3 quick-dry tops, 2 bottoms, 1 layer
- 5 pairs of underwear and socks
- Packable rain shell and comfortable walking shoes
- Universal adapter and one power bank
- Basic first-aid kit and any personal medication
- Reusable water bottle and a laundry bag

## The Laundry Multiplier

Plan to do laundry every 5-7 days. Three tops rotate cleanly with one wash, and you never pay airline checked-bag fees.

## Leave These Behind

Heavy guidebooks, full-size toiletries, "just in case" outfits, extra shoes, and a laptop if you will not work. Buy toiletries locally and replace them as you go.

{PIN}

## Pack by Cubes, Not by Item

Compression cubes keep clean and worn clothes separate and make repacking for a 6am bus a two-minute job.
""",
    },
    # ---------------- meal-prep ----------------
    {
        "niche": "meal-prep",
        "slug": "5-breakfast-meal-prep-ideas",
        "title": "5 Breakfast Meal Prep Ideas for Busy Mornings",
        "description": "Overnight oats, egg muffins, and freezer burritos that make weekday mornings calm and keep you full until lunch.",
        "tags": ["breakfast", "meal prep", "easy", "budget"],
        "seo_keyword": "breakfast meal prep ideas",
        "photo_id": "photo-1490645935967-10de6ba17061",
        "alt": "Healthy breakfast bowls with oats, fruit, and yogurt",
        "caption": "Five grab-and-go breakfasts made in one Sunday hour.",
        "content": """## 1. Overnight Oats (5 Jars)

Combine 1/2 cup rolled oats, 1/2 cup milk, 1 tbsp chia seeds, and a swipe of honey. Refrigerate overnight and top with berries in the morning.

## 2. Egg and Veggie Muffins

Whisk 8 eggs with chopped spinach, peppers, and a pinch of salt. Pour into a greased muffin tin and bake at 350F for 18 minutes. Keeps 4 days chilled or 2 months frozen.

## 3. Freezer Breakfast Burritos

Fill tortillas with scrambled eggs, black beans, and salsa, wrap tightly in foil, and freeze. Microwave for 90 seconds on the way out the door.

## 4. Greek Yogurt Parfait Jars

Layer plain Greek yogurt, granola, and fruit. Keep granola in a separate compartment so it stays crunchy.

{PIN}

## 5. Baked Oatmeal Squares

Bake a pan of oatmeal with banana and cinnamon, slice into six squares, and store in the fridge. Warm one square for a highway breakfast.

## The Sunday Time Budget

Make the oats and parfaits first (10 minutes), bake the eggs and oatmeal squares next (25 minutes), and assemble burritos while the oven cools. Total: under one hour.
""",
    },
    {
        "niche": "meal-prep",
        "slug": "sheet-pan-lunches-for-the-week",
        "title": "5 Sheet-Pan Lunches That Make a Full Week",
        "description": "One oven, two pans, five balanced lunches with enough protein and greens to keep afternoon energy steady.",
        "tags": ["lunch", "batch cooking", "high-protein", "meal prep"],
        "seo_keyword": "sheet pan lunches meal prep",
        "photo_id": "photo-1512621776951-a57141f2eefd",
        "alt": "Colorful sheet-pan lunch bowls with greens and protein",
        "caption": "Two sheet pans and five containers, no extra pots.",
        "content": """## The Formula

Pick **one protein + one sturdy vegetable + one grain + one sauce**. Everything roasts at 425F on a single tray, and the sauce goes in last so nothing gets soggy.

## Week's Menu

| Day | Protein | Vegetable | Grain | Sauce |
| --- | --- | --- | --- | --- |
| Mon | Chicken thigh | Broccoli | Brown rice | Lemon garlic |
| Tue | Chicken thigh | Peppers | Quinoa | Smoky paprika |
| Wed | Chickpeas | Sweet potato | Rice | Tahini lemon |
| Thu | Tilapia | Zucchini | Couscous | Herb yogurt |
| Fri | Tofu | Carrots | Quinoa | Sesame ginger |

## Roast in the Right Order

Start dense vegetables (sweet potato, carrots) 10 minutes before the protein and quick-cooking greens so everything finishes together.

{PIN}

## Keep Sauces Separate

A 2-ounce condiment cup per container makes day-five lunch taste freshly made. Add a squeeze of lemon right before eating to wake up the flavors.

## Storage Check

Cool completely before sealing and refrigerate up to 4 days. Freeze Friday's container if your week runs longer.
""",
    },
    {
        "niche": "meal-prep",
        "slug": "healthy-snack-boxes",
        "title": "Healthy Snack Boxes That Beat the Vending Machine",
        "description": "Build a week of portable snack boxes with protein, fiber, and crunch for under $20.",
        "tags": ["snacks", "budget", "healthy", "meal prep"],
        "seo_keyword": "healthy snack boxes meal prep",
        "photo_id": "photo-1546069901-ba9599a7e63c",
        "alt": "Bright snack and meal prep bowls with fresh produce",
        "caption": "A little crunch and protein keeps 3pm cravings away.",
        "content": """## Build Each Box in Three Parts

A satisfying snack needs **protein + fiber + crunch**. Without all three, you are back in the vending machine an hour later.

## The $20 Grocery Run

- Cottage cheese or Greek yogurt cups (protein)
- Apples, berries, and carrot sticks (fiber)
- Almonds, pumpkin seeds, and whole-grain crackers (crunch)
- Hummus and dark chocolate squares (treat that travels well)

## Five Combinations

1. Apple slices + almond butter + a handful of almonds
2. Cottage cheese + berries + cracked pepper
3. Carrot sticks + hummus + pumpkin seeds
4. Greek yogurt + granola + a square of dark chocolate
5. Cheese stick + cherry tomatoes + whole-grain crackers

{PIN}

## Portion on Sunday, Not at 3pm

Divide everything into small containers on Sunday afternoon. When the snack is already packed and visible at eye level in the fridge, the decision is made for you.
""",
    },
    {
        "niche": "meal-prep",
        "slug": "freezer-friendly-meal-prep",
        "title": "Freezer-Friendly Meal Prep: 5 Meals You Can Make Once",
        "description": "Batch-cook soups, chilis, and pasta bakes now and thank yourself on the busiest weeks of the month.",
        "tags": ["beginner", "batch cooking", "budget", "freezer"],
        "seo_keyword": "freezer friendly meal prep",
        "photo_id": "photo-1498837167922-ddd27525d352",
        "alt": "Fresh ingredients laid out for weekly meal prep",
        "caption": "Cook once, eat well for a month.",
        "content": """## Best Foods for the Freezer

Soups, chilis, curries, meatballs, and baked pasta freeze beautifully because their texture holds up to reheating. Skip leafy salads, cucumber, and dairy-heavy sauces, which separate or turn watery.

## The Five-Meal Batch

1. **Turkey and black bean chili** — 6 portions
2. **Tomato basil lentil soup** — 6 portions
3. **Chicken and rice casserole** — 4 portions
4. **Baked ziti with spinach** — 4 portions
5. **Sweet potato and chickpea curry** — 4 portions

## Freeze Flat and Label

Use freezer-safe bags laid flat on a sheet pan. Once frozen solid, stack them upright like files. Write the dish name and date on the bag with a permanent marker — future you will be grateful.

{PIN}

## Reheat Without Drying Out

Thaw overnight in the fridge when you can, then reheat gently with a splash of water or broth. Frozen solid? Use the microwave at 50% power in two-minute bursts, stirring in between.

## Rotate Monthly

Pull two meals out every week so the freezer never becomes a mystery archive of forgotten containers.
""",
    },
]


def main() -> None:
    with httpx.Client(base_url=API_BASE, timeout=60.0) as client:
        token_res = client.post(
            "/api/v1/auth/login", data={"username": EMAIL, "password": PASSWORD}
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
            img_res = httpx.get(unsplash(spec["photo_id"]), timeout=60.0, follow_redirects=True)
            img_res.raise_for_status()

            up_res = client.post(
                "/api/v1/uploads/image",
                headers=headers,
                files={"file": ("cover.jpg", img_res.content, "image/jpeg")},
            )
            up_res.raise_for_status()
            urls = up_res.json()["urls"]
            cover_url = f"{PUBLIC_BASE}{urls['hero']}"
            pin_url = unsplash(spec["photo_id"], w=1000, h=1500)
            content = spec["content"].replace(
                "{PIN}",
                pin_block(spec["photo_id"], spec["alt"], spec["caption"], spec["description"]),
            )

            payload = {
                "niche_id": niche["id"],
                "slug": spec["slug"],
                "title": spec["title"],
                "description": spec["description"],
                "content": content,
                "cover_image_url": cover_url,
                "pinterest_image_url": pin_url,
                "seo_keyword": spec["seo_keyword"],
                "meta_description": spec["description"][:160],
                "tags": spec["tags"],
                "status": "published",
            }
            res = client.post("/api/v1/posts", headers=headers, json=payload)
            if res.status_code != 201:
                print(f"FAILED {spec['slug']}: {res.status_code} {res.text}", file=sys.stderr)
                sys.exit(1)
            print(f"CREATED [{spec['niche']}] {res.json()['slug']} cover={cover_url}")


if __name__ == "__main__":
    main()
