import { useEffect, useState } from "react";
import { useParams, useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import type { Post } from "@/lib/content";
import { getPostsByNiche } from "@/lib/content";
import { getNicheConfig, type NicheConfig } from "@/config/niches";
import { BlogCard, BlogCardSkeleton } from "@/components/BlogCard";
import { NewsletterForm } from "@/components/NewsletterForm";
import { fallbackImage } from "@/lib/utils";
import { ArrowRight, BookOpen } from "lucide-react";

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.07 } },
};

const cardVariant = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.35 } },
};

function StartHereCard({
  post,
  reason,
  brandColor,
  index,
}: {
  post: Post;
  reason: string;
  brandColor: string;
  index: number;
}) {
  const [, navigate] = useLocation();
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 + 0.3 }}
      onClick={() => navigate(`/sites/${post.niche}/${post.slug}`)}
      className="flex gap-4 p-4 bg-white rounded-xl border border-stone-100 shadow-sm hover:shadow-md transition-all cursor-pointer group"
    >
      <div
        className="w-1 rounded-full flex-shrink-0"
        style={{ backgroundColor: brandColor }}
      />
      <div className="flex-1 min-w-0">
        <p className="text-xs font-medium uppercase tracking-wider mb-1" style={{ color: brandColor }}>
          {reason}
        </p>
        <h3 className="font-serif text-base font-semibold text-stone-900 leading-snug group-hover:text-stone-700 transition-colors line-clamp-2">
          {post.title}
        </h3>
        <p className="text-sm text-stone-500 mt-1 line-clamp-2">{post.description}</p>
        <span className="inline-flex items-center gap-1 text-xs font-semibold mt-2 group-hover:underline" style={{ color: brandColor }}>
          Read now <ArrowRight className="w-3 h-3" />
        </span>
      </div>
      <img
        src={post.coverImage || "/opengraph.jpg"}
        alt={post.title}
        onError={fallbackImage}
        className="w-20 h-20 object-cover rounded-lg flex-shrink-0"
      />
    </motion.div>
  );
}

export default function NicheIndexPage() {
  const params = useParams<{ niche: string }>();
  const niche = params.niche;
  const nicheConfig: NicheConfig | undefined = getNicheConfig(niche);

  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState<string>("all");

  useEffect(() => {
    setLoading(true);
    setActiveCategory("all");
    getPostsByNiche(niche)
      .then((p) => {
        setPosts(p);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [niche]);

  if (!nicheConfig) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="text-center">
          <p className="text-stone-400 text-lg mb-2">Niche not found</p>
          <a href="/" className="text-sm text-amber-700 hover:underline">← Back to home</a>
        </div>
      </div>
    );
  }

  const norm = (s: string) => s.toLowerCase().replace(/[\s_]/g, "-");

  const filteredPosts =
    activeCategory === "all"
      ? posts
      : posts.filter(
          (p) =>
            (p.category && norm(p.category) === norm(activeCategory)) ||
            p.tags.some((t) => norm(t) === norm(activeCategory)),
        );

  const startHerePosts = nicheConfig.startHere
    .map(({ postSlug, reason }) => ({
      post: posts.find((p) => p.slug === postSlug),
      reason,
    }))
    .filter((x): x is { post: Post; reason: string } => x.post !== undefined);

  const brandColor = nicheConfig.brandColor;
  const brandColorLight = nicheConfig.brandColorLight;

  return (
    <motion.main
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.35 }}
    >
      {/* Hero */}
      <section className="relative h-64 md:h-80 overflow-hidden">
        <img
          src={nicheConfig.coverImage}
          alt={nicheConfig.name}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-stone-900/85 via-stone-900/40 to-stone-900/10" />
        <div className="absolute inset-0 flex flex-col justify-end px-6 pb-8 md:px-10 max-w-6xl mx-auto">
          <motion.p
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-xs font-semibold uppercase tracking-widest mb-2"
            style={{ color: "#fbbf24" }}
          >
            {nicheConfig.logoText}
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.45 }}
            className="font-serif text-3xl md:text-5xl font-bold text-white mb-3 leading-tight"
          >
            {nicheConfig.hero.headline}
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.35 }}
            className="text-stone-200 text-sm md:text-base max-w-2xl leading-relaxed"
          >
            {nicheConfig.hero.subheadline}
          </motion.p>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 space-y-16">

        {/* Start Here section */}
        {!loading && startHerePosts.length > 0 && (
          <section>
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 rounded-lg" style={{ backgroundColor: brandColorLight }}>
                <BookOpen className="w-4 h-4" style={{ color: brandColor }} />
              </div>
              <h2 className="font-serif text-xl font-semibold text-stone-900">
                Start Here
              </h2>
              <span className="text-sm text-stone-400">— new? begin with these</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {startHerePosts.map(({ post, reason }, i) => (
                <StartHereCard
                  key={post.slug}
                  post={post}
                  reason={reason}
                  brandColor={brandColor}
                  index={i}
                />
              ))}
            </div>
          </section>
        )}

        {/* Category filter pills */}
        <section>
          <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
            <h2 className="font-serif text-xl font-semibold text-stone-900">
              All Posts
            </h2>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setActiveCategory("all")}
                className="px-4 py-1.5 rounded-full text-sm font-medium transition-all border"
                style={
                  activeCategory === "all"
                    ? {
                        backgroundColor: brandColor,
                        color: "#fff",
                        borderColor: brandColor,
                      }
                    : {
                        backgroundColor: "transparent",
                        color: "#78716c",
                        borderColor: "#d6d3d1",
                      }
                }
              >
                All
              </button>
              {nicheConfig.categories.map((cat) => (
                <button
                  key={cat.slug}
                  onClick={() =>
                    setActiveCategory(
                      activeCategory === cat.slug ? "all" : cat.slug,
                    )
                  }
                  className="px-4 py-1.5 rounded-full text-sm font-medium transition-all border"
                  style={
                    activeCategory === cat.slug
                      ? {
                          backgroundColor: brandColor,
                          color: "#fff",
                          borderColor: brandColor,
                        }
                      : {
                          backgroundColor: "transparent",
                          color: "#78716c",
                          borderColor: "#d6d3d1",
                        }
                  }
                >
                  {cat.emoji} {cat.label}
                </button>
              ))}
            </div>
          </div>

          {/* Masonry post grid */}
          {loading ? (
            <div className="columns-1 sm:columns-2 lg:columns-3 gap-5">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="break-inside-avoid mb-5">
                  <BlogCardSkeleton />
                </div>
              ))}
            </div>
          ) : filteredPosts.length === 0 ? (
            <div className="text-center py-20 bg-stone-50 rounded-2xl">
              <p className="text-stone-400 text-lg mb-2">No posts in this category yet.</p>
              <button
                onClick={() => setActiveCategory("all")}
                className="text-sm font-medium hover:underline"
                style={{ color: brandColor }}
              >
                View all posts →
              </button>
            </div>
          ) : (
            <AnimatePresence mode="wait">
              <motion.div
                key={activeCategory}
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                exit={{ opacity: 0 }}
                className="columns-1 sm:columns-2 lg:columns-3 gap-5"
              >
                {filteredPosts.map((post, i) => (
                  <motion.div
                    key={post.slug}
                    variants={cardVariant}
                    className="break-inside-avoid mb-5"
                    style={{ animationDelay: `${i * 0.06}s` }}
                  >
                    <BlogCard post={post} index={i} />
                  </motion.div>
                ))}
              </motion.div>
            </AnimatePresence>
          )}
        </section>

        {/* Newsletter */}
        <section
          className="rounded-2xl p-8 md:p-12 border"
          style={{ backgroundColor: brandColorLight, borderColor: `${brandColor}30` }}
        >
          <NewsletterForm variant="inline" />
        </section>
      </div>
    </motion.main>
  );
}
