import { useLocation } from "wouter";
import { motion, type Variants, type Easing } from "framer-motion";
import type { Post } from "@/lib/content";
import { fallbackImage, formatDate, nicheLabel } from "@/lib/utils";
import { PinterestPinButton } from "./PinterestPinButton";
import { Clock } from "lucide-react";

interface BlogCardProps {
  post: Post;
  featured?: boolean;
  index?: number;
}

export function BlogCard({ post, featured = false, index = 0 }: BlogCardProps) {
  const href = `/sites/${post.niche}/${post.slug}`;
  const pageUrl = `${window.location.origin}${href}`;
  const [, navigate] = useLocation();

  const cardVariants: Variants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.4, delay: index * 0.08, ease: "easeOut" as Easing },
    },
  };

  const goToPost = () => navigate(href);

  if (featured) {
    return (
      <motion.div variants={cardVariants} initial="hidden" animate="visible">
        <article
          onClick={goToPost}
          className="group grid md:grid-cols-2 bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300 border border-stone-100 cursor-pointer"
        >
          <div className="relative aspect-[3/2] overflow-hidden">
            <img
              src={post.coverImage || "/opengraph.jpg"}
              alt={post.title}
              onError={fallbackImage}
              className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
            />
            <PinterestPinButton
              imageUrl={post.pinterestImage || post.coverImage}
              description={post.description}
              pageUrl={pageUrl}
            />
          </div>
          <div className="p-6 md:p-8 flex flex-col justify-center">
            <div className="flex items-center gap-2 mb-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-amber-700 bg-amber-50 px-2.5 py-1 rounded-full">
                {nicheLabel(post.niche)}
              </span>
              <span className="flex items-center gap-1 text-xs text-stone-400">
                <Clock className="w-3 h-3" /> {post.readTime}
              </span>
            </div>
            <h2 className="font-serif text-2xl font-semibold text-stone-900 leading-snug group-hover:text-amber-800 transition-colors mb-3 line-clamp-2">
              {post.title}
            </h2>
            <p className="text-stone-500 text-sm leading-relaxed mb-5 line-clamp-3">
              {post.description}
            </p>
            <div className="flex items-center gap-3">
              <time className="text-xs text-stone-400">{formatDate(post.date)}</time>
              <span className="text-stone-300">·</span>
              <span className="text-xs font-semibold text-amber-700 group-hover:underline">
                Read more →
              </span>
            </div>
          </div>
        </article>
      </motion.div>
    );
  }

  return (
    <motion.div
      variants={cardVariants}
      initial="hidden"
      animate="visible"
      whileHover={{ scale: 1.02, transition: { duration: 0.2 } }}
      className="h-full"
    >
      <article
        onClick={goToPost}
        className="group bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-300 border border-stone-100 h-full flex flex-col cursor-pointer"
      >
        <div className="relative aspect-[3/2] overflow-hidden">
          <img
            src={post.coverImage || "/opengraph.jpg"}
            alt={post.title}
            onError={fallbackImage}
            className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500"
          />
          <PinterestPinButton
            imageUrl={post.pinterestImage || post.coverImage}
            description={post.description}
            pageUrl={pageUrl}
          />
          
        </div>
        <div className="p-5 flex flex-col flex-1">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full">
              {nicheLabel(post.niche)}
            </span>
            <span className="flex items-center gap-1 text-xs text-stone-400">
              <Clock className="w-3 h-3" /> {post.readTime}
            </span>
          </div>
          <h2 className="font-serif text-lg font-semibold text-stone-900 leading-snug group-hover:text-amber-800 transition-colors mb-2 line-clamp-2 flex-1">
            {post.title}
          </h2>
          <p className="text-stone-500 text-sm leading-relaxed mb-4 line-clamp-3">
            {post.description}
          </p>
          <div className="flex flex-wrap gap-1.5 mb-3">
            {post.tags.slice(0, 3).map((tag) => (
              <span
                key={tag}
                className="text-xs text-stone-500 bg-stone-100 px-2 py-0.5 rounded-full"
              >
                #{tag}
              </span>
            ))}
          </div>
          <time className="text-xs text-stone-400">{formatDate(post.date)}</time>
        </div>
      </article>
    </motion.div>
  );
}

export function BlogCardSkeleton() {
  return (
    <div className="bg-white rounded-2xl overflow-hidden border border-stone-100 animate-pulse">
      <div className="aspect-[3/2] bg-stone-200" />
      <div className="p-5 space-y-3">
        <div className="h-3 w-24 bg-stone-200 rounded-full" />
        <div className="h-5 w-full bg-stone-200 rounded" />
        <div className="h-5 w-3/4 bg-stone-200 rounded" />
        <div className="h-3 w-full bg-stone-100 rounded" />
        <div className="h-3 w-2/3 bg-stone-100 rounded" />
        <div className="h-3 w-20 bg-stone-100 rounded-full" />
      </div>
    </div>
  );
}
