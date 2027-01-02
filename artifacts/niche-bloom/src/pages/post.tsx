import { useEffect, useState } from "react";
import { useParams, Link } from "wouter";
import { ArrowLeft, Clock, Tag } from "lucide-react";
import { motion } from "framer-motion";
import type { Post } from "@/lib/content";
import { getPost } from "@/lib/content";
import { fallbackImage, formatDate, nicheLabel } from "@/lib/utils";
import { renderMarkdown } from "@/lib/markdown-renderer";
import { TableOfContents } from "@/components/TableOfContents";
import { PostSidebar } from "@/components/PostSidebar";
import { AffiliateDisclosureBanner } from "@/components/AffiliateLink";
import { RelatedPosts } from "@/components/RelatedPosts";
import { NewsletterForm } from "@/components/NewsletterForm";
import { PinterestPinButton } from "@/components/PinterestPinButton";
import { PinThisPostButton } from "@/components/PinThisPostButton";
import { ExitIntentModal } from "@/components/ExitIntentModal";
import { RichPinsHead } from "@/components/RichPinsHead";

export default function PostPage() {
  const params = useParams<{ niche: string; slug: string }>();
  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    getPost(params.niche, params.slug).then((p) => {
      setPost(p);
      setLoading(false);
      if (p) {
        document.title = `${p.title} | The Daily Curator`;
      }
    });
  }, [params.niche, params.slug]);

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16">
        <div className="grid lg:grid-cols-[1fr_300px] gap-12">
          <div className="animate-pulse space-y-6">
            <div className="h-4 w-24 bg-stone-200 rounded" />
            <div className="aspect-[3/2] bg-stone-200 rounded-2xl" />
            <div className="h-10 w-3/4 bg-stone-200 rounded" />
            <div className="h-4 w-full bg-stone-100 rounded" />
            <div className="h-4 w-5/6 bg-stone-100 rounded" />
            <div className="h-4 w-full bg-stone-100 rounded" />
            <div className="h-4 w-4/5 bg-stone-100 rounded" />
          </div>
          <div className="hidden lg:block space-y-4 animate-pulse">
            <div className="h-40 bg-stone-100 rounded-2xl" />
            <div className="h-48 bg-stone-100 rounded-2xl" />
          </div>
        </div>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-32 text-center">
        <h1 className="font-serif text-3xl font-semibold text-stone-800 mb-4">Post Not Found</h1>
        <p className="text-stone-500 mb-8">The post you're looking for doesn't exist or has been removed.</p>
        <Link href="/" className="inline-flex items-center gap-2 text-amber-700 hover:text-amber-800 font-medium">
          <ArrowLeft className="w-4 h-4" /> Back to Home
        </Link>
      </div>
    );
  }

  const pageUrl = window.location.href;
  const pinImageUrl =
    post.pinterestImage ||
    post.coverImage ||
    `/api/og/pinterest?title=${encodeURIComponent(post.title)}&niche=${encodeURIComponent(nicheLabel(post.niche))}`;

  return (
    <>
      <RichPinsHead post={post} pinImageUrl={pinImageUrl} />
      <ExitIntentModal />
      <PinThisPostButton
        imageUrl={pinImageUrl}
        description={post.description}
        pageUrl={pageUrl}
        niche={nicheLabel(post.niche)}
      />

      {/* JSON-LD */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BlogPosting",
            headline: post.title,
            description: post.description,
            image: post.coverImage,
            datePublished: post.date,
            keywords: post.tags.join(", "),
            author: { "@type": "Organization", name: "The Daily Curator" },
          }),
        }}
      />

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: "easeOut" }}
        className="max-w-6xl mx-auto px-4 sm:px-6 py-10"
      >
        {/* Back link */}
        <Link
          href={`/sites/${post.niche}`}
          className="inline-flex items-center gap-1.5 text-sm text-stone-500 hover:text-amber-700 transition-colors mb-8"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to {nicheLabel(post.niche)}
        </Link>

        <div className="grid lg:grid-cols-[1fr_300px] gap-12 items-start">
          {/* ── Main content column ── */}
          <main>
            {/* Post header */}
            <header className="mb-8">
              <div className="flex flex-wrap items-center gap-2 mb-4">
                <span className="text-xs font-semibold uppercase tracking-wider text-amber-700 bg-amber-50 px-2.5 py-1 rounded-full">
                  {nicheLabel(post.niche)}
                </span>
                <span className="flex items-center gap-1 text-xs text-stone-400">
                  <Clock className="w-3.5 h-3.5" /> {post.readTime}
                </span>
              </div>

              <h1 className="font-serif text-3xl md:text-4xl font-semibold text-stone-900 leading-tight mb-4">
                {post.title}
              </h1>
              <p className="text-stone-500 text-base leading-relaxed mb-4">{post.description}</p>
              <div className="flex flex-wrap items-center gap-3 text-xs text-stone-400">
                <time>{formatDate(post.date)}</time>
                <span>·</span>
                <span>The Daily Curator</span>
              </div>
            </header>

            {/* Cover image with Pinterest button */}
            {post.coverImage && (
              <div className="group relative rounded-2xl overflow-hidden mb-10 aspect-[3/2]">
                <img
                  src={post.coverImage || "/opengraph.jpg"}
                  alt={post.title}
                  onError={fallbackImage}
                  className="w-full h-full object-cover"
                />
                <PinterestPinButton
                  imageUrl={post.pinterestImage || post.coverImage}
                  description={post.description}
                  pageUrl={pageUrl}
                />
              </div>
            )}

            {/* ToC — mobile only */}
            <div className="lg:hidden mb-8">
              <TableOfContents content={post.content} />
            </div>

            {/* Article body */}
            <article className="max-w-none">
              {renderMarkdown(post.content)}
            </article>

            {/* Tags */}
            {post.tags.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-10 pt-8 border-t border-stone-100">
                <Tag className="w-4 h-4 text-stone-400 mt-0.5" />
                {post.tags.map((tag) => (
                  <span
                    key={tag}
                    className="text-xs text-stone-500 bg-stone-100 hover:bg-stone-200 px-3 py-1 rounded-full transition-colors cursor-default"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}

            {/* Affiliate Disclosure */}
            {post.affiliateLinks && post.affiliateLinks.length > 0 && (
              <div className="mt-10">
                <AffiliateDisclosureBanner links={post.affiliateLinks} />
              </div>
            )}

            {/* Post-footer newsletter */}
            <div className="mt-12 bg-amber-50 border border-amber-100 rounded-2xl p-8">
              <NewsletterForm variant="footer" />
            </div>

            {/* Related posts */}
            <RelatedPosts currentSlug={post.slug} niche={post.niche} />
          </main>

          {/* ── Sticky sidebar (desktop) ── */}
          <div className="hidden lg:block">
            <div className="sticky top-24 space-y-6">
              <TableOfContents content={post.content} />
              <PostSidebar currentPost={post} />
            </div>
          </div>
        </div>
      </motion.div>
    </>
  );
}
