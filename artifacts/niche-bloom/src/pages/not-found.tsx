import { useLocation } from "wouter";
import { useNicheConfig } from "@/hooks/useNicheConfig";
import { Home, ArrowLeft, Search } from "lucide-react";

export default function NotFound() {
  const [location, navigate] = useLocation();
  const nicheConfig = useNicheConfig();

  const brandColor = nicheConfig?.brandColor ?? "#92400e";
  const brandColorLight = nicheConfig?.brandColorLight ?? "#fef3c7";
  const logoText = nicheConfig?.logoText ?? "The Daily Curator";

  const nicheMatch = location.match(/^\/sites\/([^/]+)/);
  const nicheId = nicheMatch?.[1];

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <div className="text-center max-w-md w-full">
        <div
          className="w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-6"
          style={{ backgroundColor: brandColorLight }}
        >
          <Search className="w-9 h-9" style={{ color: brandColor }} />
        </div>

        <p
          className="text-xs font-semibold uppercase tracking-widest mb-3"
          style={{ color: brandColor }}
        >
          {logoText} · 404
        </p>

        <h1 className="font-serif text-4xl font-bold text-stone-900 mb-4">
          Page Not Found
        </h1>

        <p className="text-stone-500 mb-8 leading-relaxed">
          Sorry, we couldn't find the page you're looking for. It may have been
          moved, renamed, or it never existed.
        </p>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          {nicheId && nicheConfig && (
            <button
              onClick={() => navigate(`/sites/${nicheId}`)}
              className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white transition-all hover:opacity-90"
              style={{ backgroundColor: brandColor }}
            >
              <ArrowLeft className="w-4 h-4" />
              Back to {nicheConfig.name}
            </button>
          )}
          <button
            onClick={() => navigate("/")}
            className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-stone-100 text-stone-700 hover:bg-stone-200 transition-all"
          >
            <Home className="w-4 h-4" />
            Go Home
          </button>
        </div>
      </div>
    </div>
  );
}
