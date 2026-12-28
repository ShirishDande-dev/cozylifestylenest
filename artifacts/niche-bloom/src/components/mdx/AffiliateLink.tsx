import { ExternalLink, Star } from "lucide-react";

export interface AffiliateLinkData {
  product: string;
  url: string;
  price?: string;
  rating?: number;
  image?: string;
  description?: string;
  disclosure?: string;
  cta?: string;
}

export function AffiliateLinkMDX({ data }: { data: AffiliateLinkData }) {
  const {
    product,
    url,
    price,
    rating,
    image,
    description,
    disclosure,
    cta = "Check Price on Amazon",
  } = data;

  const stars = rating ? Math.round(rating) : 0;

  return (
    <div className="my-8 border border-amber-200 rounded-2xl overflow-hidden bg-gradient-to-br from-amber-50 to-white shadow-sm">
      <div className="flex gap-4 p-5">
        {image && (
          <div className="flex-shrink-0 w-24 h-24 rounded-xl overflow-hidden bg-stone-100">
            <img src={image} alt={product} className="w-full h-full object-cover" />
          </div>
        )}
        <div className="flex-1 min-w-0">
          <p className="text-xs font-semibold uppercase tracking-widest text-amber-700 mb-1">
            Recommended Product
          </p>
          <h4 className="font-serif text-lg font-semibold text-stone-900 leading-snug mb-1">
            {product}
          </h4>
          {rating !== undefined && (
            <div className="flex items-center gap-1 mb-2">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  className={`w-3.5 h-3.5 ${i < stars ? "text-amber-400 fill-amber-400" : "text-stone-300"}`}
                />
              ))}
              <span className="text-xs text-stone-400 ml-1">{rating.toFixed(1)}</span>
            </div>
          )}
          {description && (
            <p className="text-sm text-stone-600 leading-relaxed mb-3 line-clamp-2">
              {description}
            </p>
          )}
          <div className="flex items-center gap-3 flex-wrap">
            {price && (
              <span className="text-xl font-bold text-stone-900">{price}</span>
            )}
            <a
              href={url}
              target="_blank"
              rel="sponsored noopener noreferrer"
              onClick={() => console.log(`[Affiliate] Clicked: ${product}`)}
              className="inline-flex items-center gap-1.5 bg-amber-600 hover:bg-amber-700 text-white text-sm font-semibold px-4 py-2 rounded-xl transition-colors"
            >
              {cta} <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </div>
      {disclosure && (
        <div className="px-5 py-2.5 bg-amber-50 border-t border-amber-100">
          <p className="text-xs text-stone-400 italic">{disclosure}</p>
        </div>
      )}
    </div>
  );
}
