import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import type { Post } from "@/lib/content";
import { getPostsByNiche } from "@/lib/content";
import { BlogCard } from "./BlogCard";

interface RelatedPostsProps {
  currentSlug: string;
  niche: string;
}

export function RelatedPosts({ currentSlug, niche }: RelatedPostsProps) {
  const [related, setRelated] = useState<Post[]>([]);

  useEffect(() => {
    getPostsByNiche(niche).then((posts) => {
      const others = posts.filter((p) => p.slug !== currentSlug);
      // shuffle
      const shuffled = [...others].sort(() => Math.random() - 0.5);
      setRelated(shuffled.slice(0, 3));
    });
  }, [currentSlug, niche]);

  if (related.length === 0) return null;

  return (
    <section className="mt-16 pt-12 border-t border-stone-100">
      <h2 className="font-serif text-2xl font-semibold text-stone-900 mb-8">
        You Might Also Like
      </h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {related.map((post, i) => (
          <motion.div
            key={`${post.niche}-${post.slug}`}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1, duration: 0.4 }}
          >
            <BlogCard post={post} />
          </motion.div>
        ))}
      </div>
    </section>
  );
}
