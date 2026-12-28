export interface AffiliateLink {
  id: string;
  product: string;
  url: string;
  network: "amazon" | "shareasale" | "cj" | "direct";
  niche: string;
  category?: string;
  commission?: string;
}

export const AFFILIATES: Record<string, AffiliateLink> = {
  "amzn-cozy-throw": {
    id: "amzn-cozy-throw",
    product: "Bouclé Throw Blanket",
    url: "https://www.amazon.com/dp/B07XYZ?tag=cozyspaces-20",
    network: "amazon",
    niche: "home-decor",
    category: "textiles",
    commission: "4%",
  },
  "amzn-floor-lamp": {
    id: "amzn-floor-lamp",
    product: "Brass Arc Floor Lamp",
    url: "https://www.amazon.com/dp/B07GHI?tag=cozyspaces-20",
    network: "amazon",
    niche: "home-decor",
    category: "lighting",
    commission: "4%",
  },
  "amzn-meal-containers": {
    id: "amzn-meal-containers",
    product: "Glass Meal Prep Containers (10-pack)",
    url: "https://www.amazon.com/dp/B08ABC?tag=prepsmart-20",
    network: "amazon",
    niche: "meal-prep",
    category: "containers",
    commission: "3%",
  },
  "amzn-travel-cube": {
    id: "amzn-travel-cube",
    product: "Compression Packing Cubes",
    url: "https://www.amazon.com/dp/B09DEF?tag=wandersmart-20",
    network: "amazon",
    niche: "budget-travel",
    category: "luggage",
    commission: "4%",
  },
};

/** Return cloaked URL for an affiliate id. Use this everywhere instead of raw URLs. */
export function cloakedUrl(id: string): string {
  return `/api/go/${id}`;
}

/** Default disclosure text shown on every affiliate component. */
export const AFFILIATE_DISCLOSURE =
  "We may earn a small commission from purchases made through links on this page — at no extra cost to you. Thanks for supporting independent publishing.";

export function getAffiliate(id: string): AffiliateLink | undefined {
  return AFFILIATES[id];
}

export function affiliatesForNiche(niche: string): AffiliateLink[] {
  return Object.values(AFFILIATES).filter((a) => a.niche === niche);
}
