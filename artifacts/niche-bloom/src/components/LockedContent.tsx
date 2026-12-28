import { useState } from "react";
import { Lock, Unlock, Loader2 } from "lucide-react";

interface LockedContentProps {
  preview: string;
  hiddenContent: string;
  unlockTitle?: string;
  unlockReason?: string;
}

export function LockedContent({
  preview,
  hiddenContent,
  unlockTitle = "Want the rest of this guide?",
  unlockReason = "Drop your email and the full breakdown is yours instantly.",
}: LockedContentProps) {
  const [email, setEmail] = useState("");
  const [unlocked, setUnlocked] = useState(false);
  const [loading, setLoading] = useState(false);

  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return;
    setLoading(true);
    setTimeout(() => {
      console.log("[LockedContent] unlocked for:", email);
      setUnlocked(true);
      setLoading(false);
    }, 600);
  };

  if (unlocked) {
    return (
      <div className="my-8">
        <div className="flex items-center gap-2 text-sm text-amber-800 font-medium mb-4 bg-amber-50 border border-amber-200 px-4 py-2 rounded-lg">
          <Unlock className="w-4 h-4" />
          Unlocked — thanks for subscribing!
        </div>
        <div className="prose-content whitespace-pre-line text-stone-700 leading-relaxed">
          {hiddenContent}
        </div>
      </div>
    );
  }

  return (
    <div className="my-10 relative">
      {/* Blurred preview */}
      <div className="relative max-h-48 overflow-hidden rounded-t-2xl">
        <div className="text-stone-500 leading-relaxed blur-sm select-none pointer-events-none">
          {preview}
        </div>
        <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-b from-transparent to-white" />
      </div>

      {/* Email gate */}
      <div className="rounded-b-2xl border-2 border-t-0 border-amber-200 bg-white p-6 sm:p-8 -mt-4 relative z-10">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center">
            <Lock className="w-5 h-5 text-amber-700" />
          </div>
          <h3 className="font-serif text-lg font-semibold text-stone-900">{unlockTitle}</h3>
        </div>
        <p className="text-sm text-stone-600 mb-4">{unlockReason}</p>
        <form onSubmit={submit} className="flex flex-col sm:flex-row gap-2">
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="your@email.com"
            className="flex-1 px-4 py-2.5 rounded-lg border border-stone-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-amber-300"
          />
          <button
            type="submit"
            disabled={loading}
            className="bg-amber-700 hover:bg-amber-800 disabled:opacity-60 text-white text-sm font-semibold px-5 py-2.5 rounded-lg whitespace-nowrap flex items-center gap-2 justify-center"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Unlock the Rest"}
          </button>
        </form>
      </div>
    </div>
  );
}
