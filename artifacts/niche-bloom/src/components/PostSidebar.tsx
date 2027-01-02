import { useEffect, useState } from "react";
import { Link } from "wouter";
import type { Post } from "@/lib/content";
import { getAllPosts } from "@/lib/content";
import { NewsletterForm } from "./NewsletterForm";
import { PinterestFollowWidget } from "./PinterestFollowWidget";
import { AdSlot } from "./AdSlot";
import { formatDate, nicheLabel } from "@/lib/utils";

interface PostSidebarProps {
  currentPost: Post;
}

export function PostSidebar({ currentPost }: PostSidebarProps) {
  const [popular, setPopular] = useState<Post[]>([]);

  useEffect(() => {
    getAllPosts().then((all) => {
      const others = all.filter(
        (p) => !(p.niche === currentPost.niche && p.slug === currentPost.slug),
      );
      setPopular(others.slice(0, 4));
    });
  }, [currentPost.niche, currentPost.slug]);

  return (
    <aside className="space-y-6">
      {/* Author Bio */}
      <div className="bg-white border border-stone-100 rounded-2xl p-5">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-amber-200 to-stone-300 flex items-center justify-center text-amber-800 font-serif font-bold text-lg flex-shrink-0">
            N
          </div>
          <div>
            <p className="font-semibold text-stone-800 text-sm">The Daily Curator</p>
            <p className="text-xs text-stone-400">Home & Travel Curator</p>
          </div>
        </div>
        <p className="text-xs text-stone-500 leading-relaxed">
          We curate practical ideas for beautiful living and budget travel — helping you make the most of your space and adventures.
        </p>
        <a
          href="https://pinterest.com"
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 flex items-center gap-2 text-xs font-semibold text-[#E60023] hover:text-[#c0001d] transition-colors"
        >
          <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 0C5.373 0 0 5.373 0 12c0 5.084 3.163 9.426 7.627 11.174-.105-.949-.2-2.405.042-3.441.218-.937 1.407-5.965 1.407-5.965s-.359-.719-.359-1.782c0-1.668.967-2.914 2.171-2.914 1.023 0 1.518.769 1.518 1.69 0 1.029-.655 2.568-.994 3.995-.283 1.194.599 2.169 1.777 2.169 2.133 0 3.772-2.249 3.772-5.495 0-2.873-2.064-4.882-5.012-4.882-3.414 0-5.418 2.561-5.418 5.207 0 1.031.397 2.138.893 2.738a.36.36 0 0 1 .083.345l-.333 1.36c-.053.22-.174.267-.402.161-1.499-.698-2.436-2.889-2.436-4.649 0-3.785 2.75-7.262 7.929-7.262 4.163 0 7.398 2.967 7.398 6.931 0 4.136-2.607 7.464-6.227 7.464-1.216 0-2.359-.632-2.75-1.378l-.748 2.853c-.271 1.043-1.002 2.35-1.492 3.146C9.57 23.812 10.763 24 12 24c6.627 0 12-5.373 12-12S18.627 0 12 0z" />
          </svg>
          Follow on Pinterest
        </a>
      </div>

      {/* Newsletter */}
      <NewsletterForm variant="sidebar" />

      {/* Pinterest Follow Widget */}
      <PinterestFollowWidget />

      {/* Sidebar Ad Slot */}
      <AdSlot variant="sidebar" label="Sponsored" />

      {/* Popular Posts */}
      {popular.length > 0 && (
        <div className="bg-white border border-stone-100 rounded-2xl p-5">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-stone-400 mb-4">
            More to Read
          </h3>
          <ul className="space-y-3">
            {popular.map((p) => (
              <li key={`${p.niche}-${p.slug}`}>
                <Link
                  href={`/sites/${p.niche}/${p.slug}`}
                  className="group flex gap-3 items-start"
                >
                  <div className="w-14 h-14 rounded-lg overflow-hidden flex-shrink-0">
                    <img
                      src={p.coverImage}
                      alt={p.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <span className="text-[10px] font-medium uppercase tracking-wide text-amber-600">
                      {nicheLabel(p.niche)}
                    </span>
                    <p className="text-xs font-medium text-stone-700 group-hover:text-amber-800 transition-colors leading-snug line-clamp-2 mt-0.5">
                      {p.title}
                    </p>
                    <p className="text-[10px] text-stone-400 mt-0.5">{formatDate(p.date)}</p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </aside>
  );
}
