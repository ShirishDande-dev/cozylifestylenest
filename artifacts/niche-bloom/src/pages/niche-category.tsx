import { useEffect, useState } from "react";
import { useParams, useLocation } from "wouter";
import { motion } from "framer-motion";
import type { Post } from "@/lib/content";
import { getPostsByCategory } from "@/lib/content";
import { getNicheConfig } from "@/config/niches";
import { BlogCard, BlogCardSkeleton } from "@/components/BlogCard";
import { ChevronLeft } from "lucide-react";

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.07 } },
};

const cardVariant = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.35 } },
};

export default function NicheCategoryPage() {
  const params = useParams<{ niche: string; category: string }>();
  const { niche, category } = params;
  const [, navigate] = useLocation();

  const nicheConfig = getNicheConfig(niche);
  const categoryConfig = nicheConfig?.categories.find(
    (c) => c.slug === category,
  );

  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    getPostsByCategory(niche, category).then((p) => {
      setPosts(p);
      setLoading(false);
    });
  }, [niche, category]);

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

  const brandColor = nicheConfig.brandColor;
  const brandColorLight = nicheConfig.brandColorLight;

  return (
    <motion.main
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.35 }}
      className="max-w-6xl mx-auto px-4 sm:px-6 py-10"
    >
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 mb-8 text-sm">
        <button
          onClick={() => navigate(`/sites/${niche}`)}
          className="flex items-center gap-1 font-medium transition-colors hover:underline"
          style={{ color: brandColor }}
        >
          <ChevronLeft className="w-4 h-4" />
          {nicheConfig.name}
        </button>
        <span className="text-stone-300">/</span>
        <span className="text-stone-500">
          {categoryConfig ? `${categoryConfig.emoji} ${categoryConfig.label}` : category}
        </span>
      </div>

      {/* Header */}
      <div
        className="rounded-2xl p-8 mb-10 border"
        style={{ backgroundColor: brandColorLight, borderColor: `${brandColor}25` }}
      >
        <p
          className="text-xs font-semibold uppercase tracking-widest mb-2"
          style={{ color: brandColor }}
        >
          {nicheConfig.logoText}
        </p>
        <h1 className="font-serif text-3xl md:text-4xl font-bold text-stone-900 mb-2">
          {categoryConfig
            ? `${categoryConfig.emoji} ${categoryConfig.label}`
            : category}
        </h1>
        <p className="text-stone-600">
          {loading
            ? "Loading posts…"
            : `${posts.length} post${posts.length !== 1 ? "s" : ""} in this category`}
        </p>
      </div>

      {/* Posts */}
      {loading ? (
        <div className="columns-1 sm:columns-2 lg:columns-3 gap-5">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="break-inside-avoid mb-5">
              <BlogCardSkeleton />
            </div>
          ))}
        </div>
      ) : posts.length === 0 ? (
        <div className="text-center py-20 bg-stone-50 rounded-2xl">
          <p className="text-stone-400 text-lg mb-3">No posts in this category yet.</p>
          <button
            onClick={() => navigate(`/sites/${niche}`)}
            className="text-sm font-semibold hover:underline"
            style={{ color: brandColor }}
          >
            Browse all {nicheConfig.name} posts →
          </button>
        </div>
      ) : (
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="columns-1 sm:columns-2 lg:columns-3 gap-5"
        >
          {posts.map((post, i) => (
            <motion.div
              key={post.slug}
              variants={cardVariant}
              className="break-inside-avoid mb-5"
            >
              <BlogCard post={post} index={i} />
            </motion.div>
          ))}
        </motion.div>
      )}
    </motion.main>
  );
}
