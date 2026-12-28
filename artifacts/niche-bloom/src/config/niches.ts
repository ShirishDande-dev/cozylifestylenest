export interface NicheCategory {
  slug: string;
  label: string;
  emoji: string;
}

export interface NicheConfig {
  id: string;
  name: string;
  description: string;
  tagline: string;
  coverImage: string;
  brandColor: string;
  brandColorLight: string;
  logoText: string;
  social: {
    pinterest: string;
    instagram: string;
  };
  monetization: {
    amazonTag: string;
    primaryCategories: string[];
  };
  categories: NicheCategory[];
  hero: {
    headline: string;
    subheadline: string;
    cta: string;
  };
  startHere: Array<{
    postSlug: string;
    reason: string;
  }>;
}

export const NICHES: NicheConfig[] = [
  {
    id: "home-decor",
    name: "Home Decor",
    description: "Budget-friendly interior design ideas for every room and style.",
    tagline: "Transform your space without breaking the bank",
    coverImage:
      "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=1600&q=80",
    brandColor: "#92400e",
    brandColorLight: "#fef3c7",
    logoText: "CozySpaces",
    social: {
      pinterest: "https://pinterest.com/cozyspaces",
      instagram: "https://instagram.com/cozyspaces",
    },
    monetization: {
      amazonTag: "cozyspaces-20",
      primaryCategories: ["furniture", "diy", "organization"],
    },
    categories: [
      { slug: "living-room", label: "Living Room", emoji: "🛋️" },
      { slug: "bedroom", label: "Bedroom", emoji: "🛏️" },
      { slug: "kitchen", label: "Kitchen", emoji: "🍳" },
      { slug: "organization", label: "Organization", emoji: "📦" },
      { slug: "diy", label: "DIY", emoji: "🔨" },
    ],
    hero: {
      headline: "Beautiful Spaces, Smart Budgets",
      subheadline:
        "Practical design ideas for every room, every style, and every wallet",
      cta: "Browse All Ideas",
    },
    startHere: [
      {
        postSlug: "cozy-living-room-ideas",
        reason: "Best starting point for living room makeovers",
      },
      {
        postSlug: "minimalist-kitchen-organization",
        reason: "Declutter and redesign your kitchen",
      },
      {
        postSlug: "bedroom-refresh-ideas",
        reason: "Quick bedroom upgrades under $50",
      },
    ],
  },
  {
    id: "budget-travel",
    name: "Budget Travel",
    description: "See the world without draining your savings.",
    tagline: "Adventure without the financial hangover",
    coverImage:
      "https://images.unsplash.com/photo-1488085061387-422e29b40080?w=1600&q=80",
    brandColor: "#0c4a6e",
    brandColorLight: "#e0f2fe",
    logoText: "WanderSmart",
    social: {
      pinterest: "https://pinterest.com/wandersmart",
      instagram: "https://instagram.com/wandersmart",
    },
    monetization: {
      amazonTag: "wandersmart-20",
      primaryCategories: ["flights", "accommodation", "packing"],
    },
    categories: [
      { slug: "flights", label: "Flights", emoji: "✈️" },
      { slug: "europe", label: "Europe", emoji: "🗼" },
      { slug: "asia", label: "Asia", emoji: "🏯" },
      { slug: "tips", label: "Travel Tips", emoji: "💡" },
      { slug: "accommodation", label: "Accommodation", emoji: "🏨" },
    ],
    hero: {
      headline: "Travel More, Spend Less",
      subheadline:
        "Honest guides and insider tips for the budget-conscious adventurer",
      cta: "Start Exploring",
    },
    startHere: [
      {
        postSlug: "cheap-flights-secrets",
        reason: "Save hundreds on every flight",
      },
      {
        postSlug: "europe-on-50-dollars-a-day",
        reason: "Complete Europe budget blueprint",
      },
      {
        postSlug: "southeast-asia-first-timers",
        reason: "Perfect first trip to Southeast Asia",
      },
    ],
  },
  {
    id: "meal-prep",
    name: "Meal Prep",
    description: "Eat well all week with just a few hours on Sunday.",
    tagline: "Healthy eating made simple and affordable",
    coverImage:
      "https://images.unsplash.com/photo-1490645935967-10de6ba17061?w=1600&q=80",
    brandColor: "#14532d",
    brandColorLight: "#dcfce7",
    logoText: "PrepSmart",
    social: {
      pinterest: "https://pinterest.com/prepsmart",
      instagram: "https://instagram.com/prepsmart",
    },
    monetization: {
      amazonTag: "prepsmart-20",
      primaryCategories: ["containers", "appliances", "ingredients"],
    },
    categories: [
      { slug: "beginner", label: "Beginner", emoji: "👋" },
      { slug: "breakfast", label: "Breakfast", emoji: "🍳" },
      { slug: "lunch", label: "Lunch & Dinner", emoji: "🥗" },
      { slug: "snacks", label: "Snacks", emoji: "🥜" },
      { slug: "high-protein", label: "High Protein", emoji: "💪" },
    ],
    hero: {
      headline: "Meal Prep Like a Pro",
      subheadline:
        "Spend 2 hours Sunday, eat healthy all week. Simple recipes, real results.",
      cta: "Start Prepping",
    },
    startHere: [
      {
        postSlug: "weekly-meal-prep-guide",
        reason: "The complete beginner's roadmap",
      },
      {
        postSlug: "high-protein-meal-prep",
        reason: "Build muscle and save money simultaneously",
      },
    ],
  },
];

export function getNicheConfig(id: string): NicheConfig | undefined {
  return NICHES.find((n) => n.id === id);
}

export function getAllNicheIds(): string[] {
  return NICHES.map((n) => n.id);
}
