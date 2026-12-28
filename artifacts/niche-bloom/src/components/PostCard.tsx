import { Link } from "wouter";
import type { Post } from "@/lib/content";
import { formatDate, nicheLabel } from "@/lib/utils";

interface PostCardProps {
  post: Post;
  featured?: boolean;
}

export function PostCard({ post, featured = false }: PostCardProps) {
  const href = `/sites/${post.niche}/${post.slug}`;

  if (featured) {
    return (
      <Link href={href} className="group block">
        <article className="grid md:grid-cols-2 gap-8 items-center bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow border border-stone-100">
          <div className="aspect-[16/10] md:aspect-auto md:h-full overflow-hidden">
            <img
              src={post.coverImage}
              alt={post.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
          </div>
          <div className="p-6 md:p-8">
            <div className="flex items-center gap-2 mb-3">
              <span className="text-xs font-medium uppercase tracking-wider text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full">
                {nicheLabel(post.niche)}
              </span>
              <span className="text-xs text-stone-400">{post.readTime}</span>
            </div>
            <h2 className="font-serif text-2xl font-semibold text-stone-900 leading-snug group-hover:text-amber-800 transition-colors mb-3">
              {post.title}
            </h2>
            <p className="text-stone-500 text-sm leading-relaxed mb-4">{post.description}</p>
            <div className="flex items-center gap-3">
              <time className="text-xs text-stone-400">{formatDate(post.date)}</time>
              <span className="text-stone-300">·</span>
              <span className="text-xs font-medium text-amber-700">Read more →</span>
            </div>
          </div>
        </article>
      </Link>
    );
  }

  return (
    <Link href={href} className="group block">
      <article className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow border border-stone-100 h-full flex flex-col">
        <div className="aspect-[16/10] overflow-hidden">
          <img
            src={post.coverImage}
            alt={post.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        </div>
        <div className="p-5 flex flex-col flex-1">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xs font-medium uppercase tracking-wider text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full">
              {nicheLabel(post.niche)}
            </span>
            <span className="text-xs text-stone-400">{post.readTime}</span>
          </div>
          <h2 className="font-serif text-lg font-semibold text-stone-900 leading-snug group-hover:text-amber-800 transition-colors mb-2 flex-1">
            {post.title}
          </h2>
          <p className="text-stone-500 text-sm leading-relaxed mb-4 line-clamp-2">{post.description}</p>
          <div className="flex flex-wrap gap-1.5 mb-3">
            {post.tags.slice(0, 3).map((tag) => (
              <span key={tag} className="text-xs text-stone-500 bg-stone-100 px-2 py-0.5 rounded-full">
                #{tag}
              </span>
            ))}
          </div>
          <time className="text-xs text-stone-400">{formatDate(post.date)}</time>
        </div>
      </article>
    </Link>
  );
}

export function PostCardSkeleton() {
  return (
    <div className="bg-white rounded-2xl overflow-hidden border border-stone-100 animate-pulse">
      <div className="aspect-[16/10] bg-stone-200" />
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
