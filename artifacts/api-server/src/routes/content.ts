import { Router } from "express";
import { promises as fs } from "node:fs";
import path from "node:path";

const router = Router();

const CONTENT_ROOT = path.resolve(
  process.cwd(),
  "..",
  "niche-bloom",
  "src",
  "content",
);
const QUEUE_FILE = path.join(CONTENT_ROOT, "queue.json");
const VALID_NICHES = ["home-decor", "budget-travel", "meal-prep"];

interface QueueItem {
  niche: string;
  slug: string;
  title: string;
  status: string;
  savedAt: string;
  filePath: string;
  previewUrl: string;
}

interface OutlineSection {
  heading: string;
  keyPoints: string[];
  estimatedWords: number;
}

interface GeneratedOutline {
  niche: string;
  keyword: string;
  title: string;
  metaDescription: string;
  targetWordCount: number;
  estimatedReadTime: string;
  sections: OutlineSection[];
  suggestedTags: string[];
  affiliateOpportunities: string[];
  generatedAt: string;
  note: string;
}

function generateMockOutline(
  niche: string,
  keyword: string,
  targetWordCount: number,
): GeneratedOutline {
  const templates: Record<string, Partial<GeneratedOutline>> = {
    "home-decor": {
      title: `The Ultimate Guide to ${keyword}`,
      metaDescription: `Everything you need to know about ${keyword}. Practical tips, design ideas, and budget-friendly solutions for every home.`,
      sections: [
        {
          heading: `Why ${keyword} Matters More Than You Think`,
          keyPoints: [
            "First impressions and mood impact",
            "How space affects daily wellbeing",
            "Investment vs. cost perspective",
          ],
          estimatedWords: 200,
        },
        {
          heading: "Essential Tools and Materials",
          keyPoints: [
            "Must-have items for the project",
            "Budget vs premium options compared",
            "Where to source affordable supplies",
          ],
          estimatedWords: 250,
        },
        {
          heading: "Step-by-Step Process",
          keyPoints: [
            "Preparation and planning phase",
            "Main implementation steps",
            "Finishing touches and styling",
          ],
          estimatedWords: 400,
        },
        {
          heading: "Common Mistakes to Avoid",
          keyPoints: [
            "Mistake #1 with fix",
            "Mistake #2 with fix",
            "When to hire a professional",
          ],
          estimatedWords: 200,
        },
        {
          heading: "Budget Breakdown and Where to Save",
          keyPoints: [
            "Full cost estimate",
            "Where to splurge vs. save",
            "Affordable alternatives that look expensive",
          ],
          estimatedWords: 200,
        },
      ],
      suggestedTags: [
        "home decor",
        "interior design",
        "DIY",
        keyword.toLowerCase(),
        "budget",
      ],
      affiliateOpportunities: ["Tools", "Materials", "Decorative accessories"],
    },
    "budget-travel": {
      title: `How to Master ${keyword} Without Overspending`,
      metaDescription: `Your complete guide to ${keyword} on a budget. Real tips from seasoned travelers who've done it for less.`,
      sections: [
        {
          heading: `The Truth About ${keyword} No One Tells You`,
          keyPoints: [
            "Common misconceptions debunked",
            "What actually costs money vs. what's free",
            "The best time to visit",
          ],
          estimatedWords: 200,
        },
        {
          heading: "Planning and Booking Strategy",
          keyPoints: [
            "Best booking windows",
            "Tools and apps to use",
            "Flexible date strategies",
          ],
          estimatedWords: 300,
        },
        {
          heading: "On-the-Ground Tips",
          keyPoints: [
            "Local transportation secrets",
            "Where locals eat cheap",
            "Best free activities",
          ],
          estimatedWords: 350,
        },
        {
          heading: "Full Budget Breakdown",
          keyPoints: [
            "Accommodation cost range",
            "Daily food budget",
            "Activities and entrance fees",
          ],
          estimatedWords: 250,
        },
        {
          heading: "Safety and Practical Considerations",
          keyPoints: [
            "Travel insurance worth buying",
            "Emergency fund recommendations",
            "Common scams to avoid",
          ],
          estimatedWords: 150,
        },
      ],
      suggestedTags: [
        "budget travel",
        "backpacking",
        keyword.toLowerCase(),
        "travel tips",
        "save money",
      ],
      affiliateOpportunities: [
        "Travel gear",
        "Booking platforms",
        "Travel insurance",
      ],
    },
    "meal-prep": {
      title: `${keyword}: The Complete Beginner's Guide`,
      metaDescription: `Master ${keyword} with this step-by-step guide. Save time, eat healthier, and spend less every week.`,
      sections: [
        {
          heading: `Why ${keyword} Is Worth Your Time`,
          keyPoints: [
            "Time savings per week",
            "Cost comparison vs. eating out",
            "Nutritional consistency benefits",
          ],
          estimatedWords: 200,
        },
        {
          heading: "Equipment You'll Actually Need",
          keyPoints: [
            "Essential containers",
            "Useful kitchen tools",
            "Budget starter kit under $50",
          ],
          estimatedWords: 250,
        },
        {
          heading: "Step-by-Step Prep Process",
          keyPoints: [
            "Weekly planning and shopping",
            "Efficient prep sequence",
            "Safe storage guidelines",
          ],
          estimatedWords: 400,
        },
        {
          heading: "Sample Meal Plan",
          keyPoints: [
            "Breakfast options",
            "Lunch and dinner rotation",
            "Macros and cost per meal",
          ],
          estimatedWords: 300,
        },
        {
          heading: "Scaling Up and Customizing",
          keyPoints: [
            "Adapting for families",
            "Dietary restriction modifications",
            "Rotating variety to prevent boredom",
          ],
          estimatedWords: 200,
        },
      ],
      suggestedTags: [
        "meal prep",
        "healthy eating",
        keyword.toLowerCase(),
        "time saving",
        "budget meals",
      ],
      affiliateOpportunities: [
        "Meal prep containers",
        "Kitchen appliances",
        "Spice and sauce sets",
      ],
    },
  };

  const base = templates[niche] ?? templates["home-decor"]!;
  const readMinutes = Math.ceil(targetWordCount / 200);

  return {
    niche,
    keyword,
    title: base.title ?? `Complete Guide to ${keyword}`,
    metaDescription:
      base.metaDescription ?? `Your complete guide to ${keyword}.`,
    targetWordCount,
    estimatedReadTime: `${readMinutes} min read`,
    sections: base.sections ?? [],
    suggestedTags: base.suggestedTags ?? [],
    affiliateOpportunities: base.affiliateOpportunities ?? [],
    generatedAt: new Date().toISOString(),
    note: "Mock outline — connect OpenAI or Claude to generate AI-powered outlines.",
  };
}

// POST /api/content/generate-outline
router.post("/content/generate-outline", (req, res) => {
  const {
    niche,
    keyword,
    targetWordCount = 1500,
  } = req.body as {
    niche?: string;
    keyword?: string;
    targetWordCount?: number;
  };

  if (!niche || !keyword) {
    res.status(400).json({ error: "niche and keyword are required" });
    return;
  }

  if (!VALID_NICHES.includes(niche)) {
    res.status(400).json({
      error: `Invalid niche. Valid options: ${VALID_NICHES.join(", ")}`,
    });
    return;
  }

  const outline = generateMockOutline(niche, keyword, Number(targetWordCount));
  res.json(outline);
});

// POST /api/content/save-draft
router.post("/content/save-draft", async (req, res) => {
  const { niche, slug, title, content, frontmatter } = req.body as {
    niche?: string;
    slug?: string;
    title?: string;
    content?: string;
    frontmatter?: Record<string, unknown>;
  };

  if (!niche || !slug || !title || !content) {
    res.status(400).json({ error: "niche, slug, title, and content are required" });
    return;
  }

  if (!VALID_NICHES.includes(niche)) {
    res.status(400).json({
      error: `Invalid niche. Valid options: ${VALID_NICHES.join(", ")}`,
    });
    return;
  }

  const safeSlug = slug.toLowerCase().replace(/[^a-z0-9-]/g, "-");
  const draftsDir = path.join(CONTENT_ROOT, "sites", niche, "drafts");

  try {
    await fs.mkdir(draftsDir, { recursive: true });

    const fm = {
      date: new Date().toISOString().split("T")[0],
      description: "",
      tags: [] as string[],
      coverImage: "",
      readTime: `${Math.ceil(content.split(" ").length / 200)} min read`,
      status: "draft",
      seoKeyword: frontmatter?.seoKeyword ?? "",
      ...frontmatter,
    };

    const tags = Array.isArray(fm.tags) ? fm.tags as string[] : [];

    const yamlLines = [
      "---",
      `title: "${title.replace(/"/g, '\\"')}"`,
      `date: "${String(fm.date)}"`,
      `description: "${String(fm.description).replace(/"/g, '\\"')}"`,
      "tags:",
      ...tags.map((t) => `  - ${t}`),
      `coverImage: "${String(fm.coverImage)}"`,
      `readTime: "${String(fm.readTime)}"`,
      `status: "${String(fm.status)}"`,
      `seoKeyword: "${String(fm.seoKeyword)}"`,
      "---",
      "",
      content,
    ];

    const filePath = path.join(draftsDir, `${safeSlug}.md`);
    await fs.writeFile(filePath, yamlLines.join("\n"), "utf-8");

    // Update queue.json
    let queue: QueueItem[] = [];
    try {
      const raw = await fs.readFile(QUEUE_FILE, "utf-8");
      queue = JSON.parse(raw) as QueueItem[];
    } catch {
      queue = [];
    }

    const previewUrl = `/sites/${niche}/drafts/${safeSlug}`;
    const queueItem: QueueItem = {
      niche,
      slug: safeSlug,
      title,
      status: "draft",
      savedAt: new Date().toISOString(),
      filePath,
      previewUrl,
    };

    const existingIdx = queue.findIndex(
      (q) => q.slug === safeSlug && q.niche === niche,
    );
    if (existingIdx >= 0) {
      queue[existingIdx] = queueItem;
    } else {
      queue.push(queueItem);
    }

    await fs.writeFile(QUEUE_FILE, JSON.stringify(queue, null, 2), "utf-8");

    res.json({ success: true, filePath, previewUrl });
  } catch (err) {
    res.status(500).json({ error: "Failed to save draft", detail: String(err) });
  }
});

// GET /api/content/queue
router.get("/content/queue", async (_req, res) => {
  try {
    const raw = await fs.readFile(QUEUE_FILE, "utf-8");
    const queue = JSON.parse(raw) as QueueItem[];
    res.json(queue);
  } catch {
    res.json([]);
  }
});

// DELETE /api/content/queue/:niche/:slug
router.delete("/content/queue/:niche/:slug", async (req, res) => {
  const { niche, slug } = req.params;
  try {
    let queue: QueueItem[] = [];
    try {
      const raw = await fs.readFile(QUEUE_FILE, "utf-8");
      queue = JSON.parse(raw) as QueueItem[];
    } catch {
      queue = [];
    }

    const item = queue.find((q) => q.niche === niche && q.slug === slug);
    queue = queue.filter((q) => !(q.niche === niche && q.slug === slug));
    await fs.writeFile(QUEUE_FILE, JSON.stringify(queue, null, 2), "utf-8");

    if (item) {
      try {
        await fs.unlink(item.filePath);
      } catch {
        // file may not exist
      }
    }

    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: "Failed to delete draft", detail: String(err) });
  }
});

export default router;
