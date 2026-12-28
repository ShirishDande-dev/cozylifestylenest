import { useEffect, useState } from "react";
import { Link } from "wouter";
import { ArrowRight } from "lucide-react";
import { motion } from "framer-motion";
import type { Post } from "@/lib/content";
import { getAllPosts, niches } from "@/lib/content";
import { BlogCard, BlogCardSkeleton } from "@/components/BlogCard";
import { NewsletterForm } from "@/components/NewsletterForm";

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08 } },
};

export default function HomePage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAllPosts()
      .then((p) => {
        setPosts(p);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const featured = posts[0];
  const rest = posts.slice(1, 7);

  return (
    <motion.main
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
    >
      {/* Hero */}
      <section className="bg-gradient-to-b from-stone-100 to-stone-50 py-20 px-4 text-center">
        <div className="max-w-3xl mx-auto">
          <motion.p
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-amber-700 text-sm font-semibold uppercase tracking-widest mb-4"
          >
            Ideas That Inspire
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.18, duration: 0.5 }}
            className="font-serif text-4xl md:text-6xl font-semibold text-stone-900 leading-tight mb-6"
          >
            Beautiful Living,
            <br />
            Boundless Travel
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="text-stone-500 text-lg leading-relaxed max-w-xl mx-auto mb-8"
          >
            Curated guides on home decor and budget travel — practical ideas for living beautifully without breaking the bank.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="flex flex-wrap gap-3 justify-center"
          >
            {niches.map((n) => (
              <Link
                key={n.slug}
                href={`/sites/${n.slug}`}
                className="inline-flex items-center gap-2 bg-white border border-stone-200 hover:border-amber-300 text-stone-700 hover:text-amber-800 text-sm font-medium px-5 py-2.5 rounded-full transition-all shadow-sm"
              >
                {n.label} <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            ))}
          </motion.div>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16 space-y-16">
        {/* Featured Post */}
        <section>
          <h2 className="font-serif text-2xl font-semibold text-stone-900 mb-6">Featured</h2>
          {loading ? (
            <div className="grid md:grid-cols-2 gap-0 bg-white rounded-2xl overflow-hidden border border-stone-100">
              <div className="aspect-[3/2] bg-stone-200 animate-pulse" />
              <div className="p-8 space-y-4 animate-pulse">
                <div className="h-4 w-28 bg-stone-200 rounded-full" />
                <div className="h-8 w-full bg-stone-200 rounded" />
                <div className="h-4 w-3/4 bg-stone-100 rounded" />
                <div className="h-4 w-full bg-stone-100 rounded" />
              </div>
            </div>
          ) : featured ? (
            <BlogCard post={featured} featured />
          ) : null}
        </section>

        {/* Latest Posts Grid */}
        <section>
          <h2 className="font-serif text-2xl font-semibold text-stone-900 mb-6">Latest Posts</h2>
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <BlogCardSkeleton key={i} />
              ))}
            </div>
          ) : (
            <motion.div
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
              variants={containerVariants}
              initial="hidden"
              animate="visible"
            >
              {rest.map((post, i) => (
                <BlogCard key={`${post.niche}-${post.slug}`} post={post} index={i} />
              ))}
            </motion.div>
          )}
        </section>

        {/* Newsletter */}
        <section className="bg-amber-50 border border-amber-100 rounded-2xl p-8 md:p-12">
          <NewsletterForm variant="inline" />
        </section>
      </div>
    </motion.main>
  );
}
