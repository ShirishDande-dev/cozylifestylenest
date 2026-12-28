import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { getAllPosts } from "@/lib/content";
import { NICHES } from "@/config/niches";
import type { Post } from "@/lib/content";
import {
  LayoutDashboard,
  PenLine,
  FileText,
  CalendarDays,
  ChevronRight,
  Loader2,
  CheckCircle,
  AlertCircle,
  Trash2,
  Eye,
  Plus,
  Sparkles,
} from "lucide-react";

const API_BASE = "/api";

type AdminTab = "dashboard" | "new-post" | "drafts" | "calendar";

interface QueueItem {
  niche: string;
  slug: string;
  title: string;
  status: string;
  savedAt: string;
  previewUrl: string;
}

interface GeneratedOutline {
  title: string;
  metaDescription: string;
  estimatedReadTime: string;
  sections: Array<{
    heading: string;
    keyPoints: string[];
    estimatedWords: number;
  }>;
  suggestedTags: string[];
  affiliateOpportunities: string[];
  note: string;
}

// ─── Dashboard Tab ────────────────────────────────────────────────
function DashboardTab({ posts, drafts }: { posts: Post[]; drafts: QueueItem[] }) {
  const byNiche = NICHES.map((n) => ({
    ...n,
    count: posts.filter((p) => p.niche === n.id).length,
  }));
  const recent = posts.slice(0, 5);

  return (
    <div className="space-y-8">
      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: "Total Posts", value: posts.length, color: "bg-amber-50 text-amber-700 border-amber-200" },
          { label: "Niches", value: NICHES.length, color: "bg-sky-50 text-sky-700 border-sky-200" },
          { label: "Drafts", value: drafts.length, color: "bg-violet-50 text-violet-700 border-violet-200" },
          { label: "Published", value: posts.filter(p => !p.slug.includes("draft")).length, color: "bg-green-50 text-green-700 border-green-200" },
        ].map((stat) => (
          <div key={stat.label} className={`border rounded-2xl p-5 ${stat.color}`}>
            <p className="text-3xl font-bold mb-1">{stat.value}</p>
            <p className="text-sm font-medium opacity-80">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Posts by niche */}
      <div>
        <h2 className="font-serif text-lg font-semibold text-stone-800 mb-4">Posts by Niche</h2>
        <div className="grid sm:grid-cols-3 gap-3">
          {byNiche.map((n) => (
            <div key={n.id} className="bg-white border border-stone-200 rounded-2xl p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white text-sm font-bold"
                style={{ backgroundColor: n.brandColor }}>
                {n.count}
              </div>
              <div>
                <p className="font-medium text-stone-800">{n.name}</p>
                <p className="text-xs text-stone-400">{n.count} post{n.count !== 1 ? "s" : ""}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Recent posts */}
      <div>
        <h2 className="font-serif text-lg font-semibold text-stone-800 mb-4">Recent Posts</h2>
        <div className="bg-white border border-stone-200 rounded-2xl overflow-hidden">
          {recent.length === 0 ? (
            <p className="text-stone-400 text-sm p-6 text-center">No posts yet</p>
          ) : (
            <ul className="divide-y divide-stone-100">
              {recent.map((post) => (
                <li key={`${post.niche}-${post.slug}`} className="flex items-center gap-3 px-5 py-3.5">
                  <img src={post.coverImage} alt={post.title}
                    className="w-12 h-12 object-cover rounded-lg flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-stone-800 text-sm line-clamp-1">{post.title}</p>
                    <p className="text-xs text-stone-400">{post.niche} · {post.date}</p>
                  </div>
                  <a href={`/sites/${post.niche}/${post.slug}`} target="_blank" rel="noopener noreferrer"
                    className="text-stone-400 hover:text-amber-600 transition-colors">
                    <Eye className="w-4 h-4" />
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Drafts queue */}
      {drafts.length > 0 && (
        <div>
          <h2 className="font-serif text-lg font-semibold text-stone-800 mb-4">Draft Queue</h2>
          <div className="bg-white border border-stone-200 rounded-2xl overflow-hidden">
            <ul className="divide-y divide-stone-100">
              {drafts.slice(0, 3).map((d) => (
                <li key={`${d.niche}-${d.slug}`} className="flex items-center gap-3 px-5 py-3.5">
                  <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-violet-100 text-violet-700">
                    {d.status}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-stone-800 text-sm line-clamp-1">{d.title}</p>
                    <p className="text-xs text-stone-400">{d.niche} · {new Date(d.savedAt).toLocaleDateString()}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── New Post Tab ─────────────────────────────────────────────────
function NewPostTab() {
  const [niche, setNiche] = useState(NICHES[0].id);
  const [keyword, setKeyword] = useState("");
  const [tone, setTone] = useState<"professional" | "casual">("casual");
  const [targetWordCount, setTargetWordCount] = useState(1500);
  const [outline, setOutline] = useState<GeneratedOutline | null>(null);
  const [draftContent, setDraftContent] = useState("");
  const [slug, setSlug] = useState("");
  const [loadingOutline, setLoadingOutline] = useState(false);
  const [savingDraft, setSavingDraft] = useState(false);
  const [saveResult, setSaveResult] = useState<{ success: boolean; message: string } | null>(null);

  const generateOutline = async () => {
    if (!keyword.trim()) return;
    setLoadingOutline(true);
    setOutline(null);
    try {
      const res = await fetch(`${API_BASE}/content/generate-outline`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ niche, keyword, targetWordCount }),
      });
      const data = await res.json() as GeneratedOutline;
      setOutline(data);

      const outlineText = [
        `# ${data.title}`,
        "",
        `> ${data.metaDescription}`,
        "",
        ...data.sections.flatMap((s) => [
          `## ${s.heading}`,
          "",
          ...s.keyPoints.map((p) => `- ${p}`),
          "",
        ]),
      ].join("\n");
      setDraftContent(outlineText);
      setSlug(keyword.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, ""));
    } catch {
      setSaveResult({ success: false, message: "Could not reach API server. Is it running?" });
    } finally {
      setLoadingOutline(false);
    }
  };

  const saveDraft = async () => {
    if (!draftContent.trim() || !slug.trim()) return;
    setSavingDraft(true);
    setSaveResult(null);
    try {
      const title = outline?.title ?? keyword;
      const res = await fetch(`${API_BASE}/content/save-draft`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          niche,
          slug,
          title,
          content: draftContent,
          frontmatter: {
            description: outline?.metaDescription ?? "",
            tags: outline?.suggestedTags?.slice(0, 5) ?? [],
            readTime: outline?.estimatedReadTime ?? "5 min read",
            seoKeyword: keyword,
            status: "draft",
          },
        }),
      });
      const result = await res.json() as { success?: boolean; error?: string };
      if (result.success) {
        setSaveResult({ success: true, message: `Draft saved! Reload to see it in the queue.` });
      } else {
        setSaveResult({ success: false, message: result.error ?? "Unknown error" });
      }
    } catch {
      setSaveResult({ success: false, message: "Could not reach API server." });
    } finally {
      setSavingDraft(false);
    }
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <h2 className="font-serif text-xl font-semibold text-stone-800">Generate New Post</h2>

      {/* Form */}
      <div className="bg-white border border-stone-200 rounded-2xl p-6 space-y-4">
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-stone-600 uppercase tracking-wider mb-1.5">
              Niche
            </label>
            <select
              value={niche}
              onChange={(e) => setNiche(e.target.value)}
              className="w-full border border-stone-200 rounded-xl px-3 py-2.5 text-sm text-stone-800 focus:outline-none focus:ring-2 focus:ring-amber-400 bg-white"
            >
              {NICHES.map((n) => (
                <option key={n.id} value={n.id}>{n.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-stone-600 uppercase tracking-wider mb-1.5">
              Tone
            </label>
            <select
              value={tone}
              onChange={(e) => setTone(e.target.value as "professional" | "casual")}
              className="w-full border border-stone-200 rounded-xl px-3 py-2.5 text-sm text-stone-800 focus:outline-none focus:ring-2 focus:ring-amber-400 bg-white"
            >
              <option value="casual">Casual & Friendly</option>
              <option value="professional">Professional & Expert</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-stone-600 uppercase tracking-wider mb-1.5">
            Focus Keyword
          </label>
          <input
            type="text"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="e.g. 'minimalist living room' or 'budget hostels Europe'"
            className="w-full border border-stone-200 rounded-xl px-3 py-2.5 text-sm text-stone-800 focus:outline-none focus:ring-2 focus:ring-amber-400"
            onKeyDown={(e) => e.key === "Enter" && generateOutline()}
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-stone-600 uppercase tracking-wider mb-1.5">
            Target Word Count: {targetWordCount.toLocaleString()}
          </label>
          <input
            type="range"
            min={800}
            max={3000}
            step={100}
            value={targetWordCount}
            onChange={(e) => setTargetWordCount(Number(e.target.value))}
            className="w-full accent-amber-600"
          />
          <div className="flex justify-between text-xs text-stone-400 mt-0.5">
            <span>800</span><span>3,000</span>
          </div>
        </div>

        <button
          onClick={generateOutline}
          disabled={!keyword.trim() || loadingOutline}
          className="flex items-center gap-2 bg-amber-600 hover:bg-amber-700 disabled:opacity-50 text-white font-semibold text-sm px-5 py-2.5 rounded-xl transition-colors"
        >
          {loadingOutline ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Sparkles className="w-4 h-4" />
          )}
          Generate Outline
        </button>
      </div>

      {/* Outline preview */}
      {outline && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 text-sm space-y-2">
          <p className="font-semibold text-amber-900">{outline.title}</p>
          <p className="text-stone-600 text-xs">{outline.estimatedReadTime} · {outline.suggestedTags.join(", ")}</p>
          <p className="text-xs text-amber-700 italic">{outline.note}</p>
          <ul className="mt-2 space-y-1">
            {outline.sections.map((s, i) => (
              <li key={i} className="text-stone-600 flex items-start gap-2">
                <ChevronRight className="w-3.5 h-3.5 text-amber-500 mt-0.5 flex-shrink-0" />
                <span><strong>{s.heading}</strong> — {s.keyPoints.slice(0, 2).join(", ")}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Editable content */}
      {draftContent && (
        <div className="space-y-3">
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-stone-600 uppercase tracking-wider mb-1.5">
                Slug
              </label>
              <input
                type="text"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                className="w-full border border-stone-200 rounded-xl px-3 py-2.5 text-sm font-mono text-stone-800 focus:outline-none focus:ring-2 focus:ring-amber-400"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-stone-600 uppercase tracking-wider mb-1.5">
              Content (Markdown)
            </label>
            <textarea
              value={draftContent}
              onChange={(e) => setDraftContent(e.target.value)}
              rows={14}
              className="w-full border border-stone-200 rounded-xl px-4 py-3 text-sm font-mono text-stone-800 focus:outline-none focus:ring-2 focus:ring-amber-400 resize-y"
            />
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={saveDraft}
              disabled={savingDraft}
              className="flex items-center gap-2 bg-stone-800 hover:bg-stone-900 disabled:opacity-50 text-white font-semibold text-sm px-5 py-2.5 rounded-xl transition-colors"
            >
              {savingDraft ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileText className="w-4 h-4" />}
              Save Draft
            </button>
            {saveResult && (
              <span className={`flex items-center gap-1.5 text-sm ${saveResult.success ? "text-green-700" : "text-red-600"}`}>
                {saveResult.success ? <CheckCircle className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
                {saveResult.message}
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Drafts Tab ───────────────────────────────────────────────────
function DraftsTab() {
  const [drafts, setDrafts] = useState<QueueItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [deletingKey, setDeletingKey] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/content/queue`);
      const data = await res.json() as QueueItem[];
      setDrafts(Array.isArray(data) ? data : []);
    } catch {
      setDrafts([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { void load(); }, []);

  const deleteDraft = async (niche: string, slug: string) => {
    const key = `${niche}/${slug}`;
    setDeletingKey(key);
    try {
      await fetch(`${API_BASE}/content/queue/${niche}/${slug}`, { method: "DELETE" });
      await load();
    } finally {
      setDeletingKey(null);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-serif text-xl font-semibold text-stone-800">Draft Queue</h2>
        <button onClick={load} className="text-xs text-stone-400 hover:text-amber-600 transition-colors">
          Refresh
        </button>
      </div>

      {loading ? (
        <div className="flex items-center gap-2 text-stone-400 py-8">
          <Loader2 className="w-4 h-4 animate-spin" />
          <span className="text-sm">Loading drafts…</span>
        </div>
      ) : drafts.length === 0 ? (
        <div className="bg-white border border-stone-200 rounded-2xl p-10 text-center">
          <FileText className="w-8 h-8 text-stone-300 mx-auto mb-3" />
          <p className="text-stone-400 text-sm">No drafts yet. Generate a post to get started.</p>
        </div>
      ) : (
        <div className="bg-white border border-stone-200 rounded-2xl overflow-hidden">
          <ul className="divide-y divide-stone-100">
            {drafts.map((d) => {
              const key = `${d.niche}/${d.slug}`;
              return (
                <li key={key} className="flex items-center gap-3 px-5 py-4">
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-stone-800 text-sm line-clamp-1">{d.title}</p>
                    <p className="text-xs text-stone-400 mt-0.5">
                      {d.niche} · {d.slug} · saved {new Date(d.savedAt).toLocaleDateString()}
                    </p>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-violet-100 text-violet-700 flex-shrink-0">
                    {d.status}
                  </span>
                  <button
                    onClick={() => void deleteDraft(d.niche, d.slug)}
                    disabled={deletingKey === key}
                    className="text-stone-300 hover:text-red-500 transition-colors flex-shrink-0"
                    aria-label="Delete draft"
                  >
                    {deletingKey === key
                      ? <Loader2 className="w-4 h-4 animate-spin" />
                      : <Trash2 className="w-4 h-4" />}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}

// ─── Calendar Tab ─────────────────────────────────────────────────
function CalendarTab({ posts }: { posts: Post[] }) {
  const today = new Date();
  const year = today.getFullYear();
  const month = today.getMonth();
  const monthName = today.toLocaleDateString("en-US", { month: "long", year: "numeric" });

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayOfMonth = new Date(year, month, 1).getDay();

  const postsByDay: Record<number, Post[]> = {};
  posts.forEach((p) => {
    const d = new Date(p.date);
    if (d.getFullYear() === year && d.getMonth() === month) {
      const day = d.getDate();
      if (!postsByDay[day]) postsByDay[day] = [];
      postsByDay[day].push(p);
    }
  });

  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);
  const blanks = Array.from({ length: firstDayOfMonth }, (_, i) => i);

  const nicheColors: Record<string, string> = {};
  NICHES.forEach((n) => { nicheColors[n.id] = n.brandColor; });

  return (
    <div className="space-y-4">
      <h2 className="font-serif text-xl font-semibold text-stone-800">{monthName}</h2>

      <div className="bg-white border border-stone-200 rounded-2xl overflow-hidden">
        {/* Day headers */}
        <div className="grid grid-cols-7 border-b border-stone-100">
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
            <div key={d} className="py-2 text-center text-xs font-semibold text-stone-400 uppercase tracking-wider">
              {d}
            </div>
          ))}
        </div>

        {/* Calendar grid */}
        <div className="grid grid-cols-7">
          {blanks.map((i) => (
            <div key={`blank-${i}`} className="min-h-[72px] border-r border-b border-stone-100 bg-stone-50" />
          ))}
          {days.map((day) => {
            const isToday = day === today.getDate();
            const dayPosts = postsByDay[day] ?? [];
            return (
              <div
                key={day}
                className={`min-h-[72px] p-2 border-r border-b border-stone-100 ${isToday ? "bg-amber-50" : "bg-white hover:bg-stone-50"} transition-colors`}
              >
                <span className={`text-xs font-semibold ${isToday ? "text-amber-700" : "text-stone-500"}`}>
                  {day}
                </span>
                <div className="mt-1 space-y-0.5">
                  {dayPosts.slice(0, 2).map((p) => (
                    <div
                      key={p.slug}
                      className="truncate text-xs px-1.5 py-0.5 rounded font-medium text-white"
                      style={{ backgroundColor: nicheColors[p.niche] ?? "#78716c" }}
                      title={p.title}
                    >
                      {p.title.slice(0, 18)}…
                    </div>
                  ))}
                  {dayPosts.length > 2 && (
                    <div className="text-xs text-stone-400">+{dayPosts.length - 2} more</div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-3">
        {NICHES.map((n) => (
          <div key={n.id} className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded-sm" style={{ backgroundColor: n.brandColor }} />
            <span className="text-xs text-stone-500">{n.name}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Main Admin Page ──────────────────────────────────────────────
export default function AdminPage() {
  const [tab, setTab] = useState<AdminTab>("dashboard");
  const [posts, setPosts] = useState<Post[]>([]);
  const [drafts, setDrafts] = useState<QueueItem[]>([]);
  const [loadingPosts, setLoadingPosts] = useState(true);

  useEffect(() => {
    getAllPosts().then((p) => {
      setPosts(p);
      setLoadingPosts(false);
    });
    fetch(`${API_BASE}/content/queue`)
      .then((r) => r.json())
      .then((d: unknown) => { if (Array.isArray(d)) setDrafts(d as QueueItem[]); })
      .catch(() => {});
  }, []);

  const tabs: Array<{ id: AdminTab; label: string; icon: React.ReactNode }> = [
    { id: "dashboard", label: "Dashboard", icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: "new-post", label: "New Post", icon: <PenLine className="w-4 h-4" /> },
    { id: "drafts", label: `Drafts${drafts.length > 0 ? ` (${drafts.length})` : ""}`, icon: <FileText className="w-4 h-4" /> },
    { id: "calendar", label: "Calendar", icon: <CalendarDays className="w-4 h-4" /> },
  ];

  return (
    <div className="min-h-screen bg-stone-50">
      {/* Header */}
      <div className="bg-white border-b border-stone-200 sticky top-16 z-40">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="flex items-center gap-2 py-1">
            <div className="flex items-center gap-2 pr-6 border-r border-stone-200 py-3">
              <Plus className="w-4 h-4 text-amber-600" />
              <span className="font-semibold text-stone-800 text-sm">Admin</span>
            </div>
            <nav className="flex gap-1 py-1.5">
              {tabs.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setTab(t.id)}
                  className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium transition-all ${
                    tab === t.id
                      ? "bg-amber-50 text-amber-700"
                      : "text-stone-500 hover:text-stone-800 hover:bg-stone-100"
                  }`}
                >
                  {t.icon} {t.label}
                </button>
              ))}
            </nav>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
        {loadingPosts && tab === "dashboard" ? (
          <div className="flex items-center gap-2 text-stone-400">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span className="text-sm">Loading content…</span>
          </div>
        ) : (
          <motion.div
            key={tab}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
          >
            {tab === "dashboard" && <DashboardTab posts={posts} drafts={drafts} />}
            {tab === "new-post" && <NewPostTab />}
            {tab === "drafts" && <DraftsTab />}
            {tab === "calendar" && <CalendarTab posts={posts} />}
          </motion.div>
        )}
      </div>
    </div>
  );
}
