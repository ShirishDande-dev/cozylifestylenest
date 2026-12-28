import { Router, type IRouter } from "express";
import { promises as fs } from "node:fs";
import path from "node:path";

const router: IRouter = Router();

const TRACK_FILE = path.resolve(process.cwd(), "data", "clicks.json");

interface AffiliateLinkConfig {
  id: string;
  url: string;
  product: string;
  network: string;
}

const AFFILIATES: Record<string, AffiliateLinkConfig> = {
  "amzn-cozy-throw": {
    id: "amzn-cozy-throw",
    url: "https://www.amazon.com/dp/B07XYZ?tag=cozyspaces-20",
    product: "Bouclé Throw Blanket",
    network: "amazon",
  },
  "amzn-meal-containers": {
    id: "amzn-meal-containers",
    url: "https://www.amazon.com/dp/B08ABC?tag=prepsmart-20",
    product: "Glass Meal Prep Containers",
    network: "amazon",
  },
  "amzn-travel-cube": {
    id: "amzn-travel-cube",
    url: "https://www.amazon.com/dp/B09DEF?tag=wandersmart-20",
    product: "Compression Packing Cubes",
    network: "amazon",
  },
  "amzn-floor-lamp": {
    id: "amzn-floor-lamp",
    url: "https://www.amazon.com/dp/B07GHI?tag=cozyspaces-20",
    product: "Brass Arc Floor Lamp",
    network: "amazon",
  },
};

async function loadClicks(): Promise<Record<string, number>> {
  try {
    const raw = await fs.readFile(TRACK_FILE, "utf8");
    return JSON.parse(raw) as Record<string, number>;
  } catch {
    return {};
  }
}

async function saveClicks(data: Record<string, number>): Promise<void> {
  await fs.mkdir(path.dirname(TRACK_FILE), { recursive: true });
  await fs.writeFile(TRACK_FILE, JSON.stringify(data, null, 2));
}

router.get("/go/:id", async (req, res) => {
  const id = req.params.id;
  const link = AFFILIATES[id];
  if (!link) {
    res.status(404).send("Affiliate link not found");
    return;
  }

  // Track click (fire-and-forget)
  loadClicks()
    .then((clicks) => {
      clicks[id] = (clicks[id] ?? 0) + 1;
      return saveClicks(clicks);
    })
    .catch((err) => console.error("[affiliates] track failed:", err));

  res.redirect(302, link.url);
});

router.get("/affiliates", (_req, res) => {
  res.json(Object.values(AFFILIATES));
});

router.get("/affiliates/clicks", async (_req, res) => {
  const clicks = await loadClicks();
  res.json(clicks);
});

export default router;
