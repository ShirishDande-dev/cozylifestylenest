import { NICHES } from "@/config/niches";
import { api } from "@/lib/api";

export interface PostFrontmatter {
  title: string;
  date: string;
  description: string;
  tags: string[];
  category?: string;
  coverImage: string;
  readTime: string;
  affiliateLinks?: Array<{ text: string; url: string }>;
  pinterestImage?: string;
}

export interface Post extends PostFrontmatter {
  slug: string;
  niche: string;
  content: string;
}

export interface BackendPost {
  id: number;
  slug: string;
  title: string;
  description: string;
  content: string;
  status: string;
  tags: string[];
  niche_id: number;
  cover_image_url?: string;
  pinterest_image_url?: string;
  read_time?: number;
  published_at?: string;
  created_at: string;
}

export interface BackendPostsResponse {
  items: BackendPost[];
  total: number;
  page: number;
  page_size: number;
}

export const niches = NICHES.map((n) => ({ slug: n.id, label: n.name }));

function parseFrontmatter(raw: string): {
  data: Record<string, unknown>;
  content: string;
} {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  if (!match) return { data: {}, content: raw };

  const yamlStr = match[1];
  const content = match[2];

  const data: Record<string, unknown> = {};

  let currentKey = "";
  let inArray = false;
  const arrayItems: unknown[] = [];
  let inObjectArray = false;
  const objectArrayItems: Record<string, string>[] = [];
  let currentObject: Record<string, string> = {};

  const lines = yamlStr.split("\n");

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    if (line.startsWith("  - ") && inObjectArray) {
      if (currentObject && Object.keys(currentObject).length > 0) {
        objectArrayItems.push(currentObject);
      }
      currentObject = {};
      continue;
    }

    if (line.startsWith("    ") && inObjectArray) {
      const objMatch = line.trim().match(/^(\w+):\s*"?(.+?)"?\s*$/);
      if (objMatch) {
        currentObject[objMatch[1]] = objMatch[2].replace(/^["']|["']$/g, "");
      }
      continue;
    }

    if (line.startsWith("  - ") && inArray) {
      arrayItems.push(line.substring(4).trim().replace(/^["']|["']$/g, ""));
      continue;
    }

    if (inArray) {
      data[currentKey] = arrayItems.slice();
      arrayItems.length = 0;
      inArray = false;
    }

    if (inObjectArray) {
      if (currentObject && Object.keys(currentObject).length > 0) {
        objectArrayItems.push(currentObject);
      }
      data[currentKey] = objectArrayItems.slice();
      objectArrayItems.length = 0;
      currentObject = {};
      inObjectArray = false;
    }

    const keyVal = line.match(/^(\w+(?:[\w]+)*):\s*(.*)$/);
    if (keyVal) {
      currentKey = keyVal[1];
      const val = keyVal[2].trim();

      if (val === "" || val === "|") {
        const nextLine = lines[i + 1];
        if (nextLine && nextLine.startsWith("  - ")) {
          if (lines[i + 2] && lines[i + 2].match(/^    \w+:/)) {
            inObjectArray = true;
          } else {
            inArray = true;
          }
        }
      } else {
        data[currentKey] = val.replace(/^["']|["']$/g, "");
      }
    }
  }

  if (inArray) data[currentKey] = arrayItems.slice();
  if (inObjectArray) {
    if (currentObject && Object.keys(currentObject).length > 0) {
      objectArrayItems.push(currentObject);
    }
    data[currentKey] = objectArrayItems.slice();
  }

  return { data, content: content.trim() };
}

const API_ORIGIN = (import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");

function normalizeAssetUrl(url: string | undefined): string {
  if (!url) return "";
  // Backend static assets are returned as root-relative /api/static/... paths.
  // When the API runs on a different origin (local dev), prefix it so the
  // browser fetches the image from FastAPI rather than the Vite dev server.
  if (url.startsWith("/")) {
    if (
      API_ORIGIN &&
      typeof window !== "undefined" &&
      API_ORIGIN !== window.location.origin
    ) {
      return `${API_ORIGIN}${url}`;
    }
    return url;
  }
  // Posts seeded locally store http://localhost:8080/api/static/... URLs.
  // On a deployed origin, rewrite those to same-origin paths so images load.
  const isDeployed =
    typeof window !== "undefined" &&
    !["localhost", "127.0.0.1"].includes(window.location.hostname);
  if (isDeployed) {
    return url.replace(/^https?:\/\/localhost:8080(?=\/api\/static\/)/i, "");
  }
  return url;
}

function convertBackendPost(bp: BackendPost, niche: string): Post {
  return {
    title: bp.title,
    date: bp.published_at || bp.created_at,
    description: bp.description || "",
    tags: bp.tags || [],
    category: undefined,
    coverImage: normalizeAssetUrl(bp.cover_image_url),
    pinterestImage: normalizeAssetUrl(bp.pinterest_image_url),
    readTime: `${bp.read_time || 5} min read`,
    affiliateLinks: [],
    slug: bp.slug,
    niche,
    content: bp.content || "",
  };
}

function mergePosts(...groups: Post[][]): Post[] {
  const byKey = new Map<string, Post>();
  for (const group of groups) {
    for (const post of group) {
      byKey.set(`${post.niche}/${post.slug}`, post);
    }
  }
  return Array.from(byKey.values()).sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
  );
}

async function getNicheSlugById(): Promise<Map<number, string>> {
  try {
    const niches: Array<{ id: number; slug: string }> = await api.get("/api/v1/niches");
    return new Map(niches.map((n) => [n.id, n.slug]));
  } catch {
    return new Map();
  }
}

async function getBackendPosts(nicheSlug?: string): Promise<Post[]> {
  try {
    const query = nicheSlug
      ? `?niche_slug=${encodeURIComponent(nicheSlug)}&page_size=100`
      : "?page_size=100";
    const response: BackendPostsResponse = await api.get(`/api/v1/posts${query}`);
    if (!response?.items) return [];
    const nicheMap = await getNicheSlugById();
    return response.items.map((p) =>
      convertBackendPost(p, nicheSlug || nicheMap.get(p.niche_id) || ""),
    );
  } catch (error) {
    console.warn("Failed to fetch posts from API, falling back to markdown:", error);
    return [];
  }
}

export async function getAllPosts(): Promise<Post[]> {
  const [backendPosts, localPosts] = await Promise.all([
    getBackendPosts(),
    getLocalPosts(),
  ]);
  // Backend posts take priority so API-created content fills the featured/grid cards.
  return mergePosts(backendPosts, localPosts);
}

async function getLocalPosts(): Promise<Post[]> {
  const allFiles = import.meta.glob("/src/content/sites/**/*.md", {
    query: "?raw",
    import: "default",
  });

  const posts: Post[] = [];

  for (const [path, loader] of Object.entries(allFiles)) {
    const raw = (await loader()) as string;
    const { data, content } = parseFrontmatter(raw);
    const parts = path.split("/");
    const sitesIdx = parts.indexOf("sites");
    const niche = sitesIdx >= 0 ? (parts[sitesIdx + 1] ?? "") : parts[parts.length - 2];
    const slug = parts[parts.length - 1].replace(".md", "");

    const tags = Array.isArray(data.tags)
      ? (data.tags as string[])
      : typeof data.tags === "string"
        ? [data.tags]
        : [];

    const affiliateLinks = Array.isArray(data.affiliateLinks)
      ? (data.affiliateLinks as Array<{ text: string; url: string }>)
      : [];

    const category =
      typeof data.category === "string" ? data.category : undefined;

    posts.push({
      title: String(data.title ?? ""),
      date: String(data.date ?? ""),
      description: String(data.description ?? ""),
      tags,
      category,
      coverImage: String(data.coverImage ?? ""),
      readTime: String(data.readTime ?? ""),
      affiliateLinks,
      niche,
      slug,
      content,
    });
  }

  return posts.sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
  );
}

export async function getPostsByNiche(niche: string): Promise<Post[]> {
  const [backendPosts, localPosts] = await Promise.all([
    getBackendPosts(niche),
    getLocalPosts(),
  ]);
  return mergePosts(
    backendPosts,
    localPosts.filter((p) => p.niche === niche),
  );
}

export async function getPostsByCategory(
  niche: string,
  categorySlug: string,
): Promise<Post[]> {
  const posts = await getPostsByNiche(niche);
  const norm = (s: string) => s.toLowerCase().replace(/[\s_]/g, "-");
  return posts.filter(
    (p) =>
      (p.category && norm(p.category) === norm(categorySlug)) ||
      p.tags.some((t) => norm(t) === norm(categorySlug)),
  );
}

export async function getPost(
  niche: string,
  slug: string,
): Promise<Post | null> {
  // Prefer FastAPI-created posts, then fall back to bundled markdown posts.
  try {
    const bp: BackendPost = await api.get(`/api/v1/posts/${encodeURIComponent(slug)}`);
    if (bp) {
      const nicheMap = await getNicheSlugById();
      const postNiche = nicheMap.get(bp.niche_id) || niche;
      if (postNiche === niche) {
        return convertBackendPost(bp, niche);
      }
    }
  } catch {
    // Not found in backend or API unavailable; try markdown below.
  }

  const all = await getLocalPosts();
  return all.find((p) => p.niche === niche && p.slug === slug) ?? null;
}
