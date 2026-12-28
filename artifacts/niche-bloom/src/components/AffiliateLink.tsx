import { ExternalLink, ShoppingBag, ArrowRight, Info } from "lucide-react";
import { cn } from "@/lib/utils";

type AffiliateLinkVariant = "inline" | "card" | "cta";

interface AffiliateLinkProps {
  text: string;
  url: string;
  variant?: AffiliateLinkVariant;
  description?: string;
  className?: string;
}

function trackClick(text: string, url: string) {
  console.log("[Affiliate Click]", { text, url, timestamp: new Date().toISOString() });
}

export function AffiliateLink({
  text,
  url,
  variant = "inline",
  description,
  className,
}: AffiliateLinkProps) {
  const handleClick = () => trackClick(text, url);

  if (variant === "inline") {
    return (
      <a
        href={url}
        target="_blank"
        rel="sponsored noopener noreferrer"
        onClick={handleClick}
        className={cn(
          "inline-flex items-center gap-1 text-amber-700 hover:text-amber-900 underline underline-offset-2 font-medium transition-colors",
          className,
        )}
      >
        {text}
        <ExternalLink className="w-3 h-3 flex-shrink-0" />
      </a>
    );
  }

  if (variant === "card") {
    return (
      <a
        href={url}
        target="_blank"
        rel="sponsored noopener noreferrer"
        onClick={handleClick}
        className={cn(
          "group flex items-start gap-4 bg-amber-50 border border-amber-100 hover:border-amber-300 rounded-xl p-4 transition-all hover:shadow-sm",
          className,
        )}
      >
        <div className="w-10 h-10 bg-amber-100 rounded-lg flex items-center justify-center flex-shrink-0 group-hover:bg-amber-200 transition-colors">
          <ShoppingBag className="w-5 h-5 text-amber-700" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5 mb-0.5">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-amber-600 bg-amber-100 px-1.5 py-0.5 rounded">
              Affiliate
            </span>
          </div>
          <p className="text-sm font-semibold text-stone-800 group-hover:text-amber-800 transition-colors leading-snug">
            {text}
          </p>
          {description && (
            <p className="text-xs text-stone-500 mt-0.5 leading-relaxed">{description}</p>
          )}
        </div>
        <ExternalLink className="w-4 h-4 text-stone-400 group-hover:text-amber-600 transition-colors flex-shrink-0 mt-0.5" />
      </a>
    );
  }

  if (variant === "cta") {
    return (
      <a
        href={url}
        target="_blank"
        rel="sponsored noopener noreferrer"
        onClick={handleClick}
        className={cn(
          "inline-flex items-center gap-2 bg-amber-700 hover:bg-amber-800 text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition-colors shadow-sm hover:shadow",
          className,
        )}
      >
        {text} <ArrowRight className="w-4 h-4" />
      </a>
    );
  }

  return null;
}

interface AffiliateDisclosureBannerProps {
  links: Array<{ text: string; url: string }>;
}

export function AffiliateDisclosureBanner({ links }: AffiliateDisclosureBannerProps) {
  return (
    <aside className="bg-amber-50 border border-amber-100 rounded-2xl p-6">
      <div className="flex items-center gap-2 mb-4">
        <Info className="w-4 h-4 text-amber-600 flex-shrink-0" />
        <span className="text-xs font-semibold uppercase tracking-wider text-amber-700">
          Affiliate Disclosure
        </span>
      </div>
      <div className="space-y-2">
        {links.map((link, i) => (
          <AffiliateLink key={i} text={link.text} url={link.url} variant="card" />
        ))}
      </div>
      <p className="text-xs text-stone-400 mt-4 leading-relaxed">
        Links above may be affiliate links. If you click through and make a purchase, we may earn a small commission — at no extra cost to you. We only recommend products we genuinely believe in.
      </p>
    </aside>
  );
}
