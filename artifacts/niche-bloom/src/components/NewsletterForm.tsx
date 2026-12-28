import { useState } from "react";
import { Mail, ArrowRight, CheckCircle, AlertCircle, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

type FormStatus = "idle" | "loading" | "success" | "error";

interface NewsletterFormProps {
  variant?: "sidebar" | "footer" | "inline";
  className?: string;
}

function validateEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function NewsletterForm({ variant = "inline", className }: NewsletterFormProps) {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<FormStatus>("idle");
  const [errorMsg, setErrorMsg] = useState("");

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMsg("");

    if (!validateEmail(email)) {
      setErrorMsg("Please enter a valid email address.");
      setStatus("error");
      return;
    }

    setStatus("loading");

    // Simulate async — no backend yet
    setTimeout(() => {
      console.log("[Newsletter] Subscribed:", email);
      setStatus("success");
    }, 800);
  };

  if (variant === "sidebar") {
    return (
      <div className={cn("bg-amber-50 border border-amber-100 rounded-2xl p-5", className)}>
        <div className="flex items-center gap-2 mb-3">
          <Mail className="w-4 h-4 text-amber-600" />
          <h3 className="font-semibold text-stone-800 text-sm">Stay Inspired</h3>
        </div>
        <p className="text-xs text-stone-500 leading-relaxed mb-4">
          Weekly ideas delivered to your inbox. No spam.
        </p>

        {status === "success" ? (
          <div className="flex items-center gap-2 text-sm text-amber-800">
            <CheckCircle className="w-4 h-4 text-amber-600" />
            <span>You're subscribed!</span>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-2">
            <input
              type="email"
              value={email}
              onChange={(e) => { setEmail(e.target.value); setStatus("idle"); setErrorMsg(""); }}
              placeholder="your@email.com"
              className={cn(
                "w-full px-3 py-2 rounded-lg border bg-white text-sm text-stone-800 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-amber-300 transition-all",
                status === "error" ? "border-red-300" : "border-stone-200",
              )}
            />
            {errorMsg && (
              <div className="flex items-center gap-1 text-xs text-red-600">
                <AlertCircle className="w-3 h-3" />
                {errorMsg}
              </div>
            )}
            <button
              type="submit"
              disabled={status === "loading"}
              className="w-full bg-amber-700 hover:bg-amber-800 disabled:opacity-60 text-white text-sm font-medium py-2 rounded-lg transition-colors flex items-center justify-center gap-2"
            >
              {status === "loading" ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <>Subscribe <ArrowRight className="w-3.5 h-3.5" /></>
              )}
            </button>
          </form>
        )}
      </div>
    );
  }

  // inline / footer variant
  return (
    <div className={cn("text-center", className)}>
      <div className="flex justify-center mb-4">
        <div className="w-12 h-12 bg-amber-100 rounded-full flex items-center justify-center">
          <Mail className="w-6 h-6 text-amber-700" />
        </div>
      </div>
      <h2 className="font-serif text-2xl md:text-3xl font-semibold text-stone-900 mb-2">
        Stay Inspired
      </h2>
      <p className="text-stone-500 max-w-md mx-auto mb-6 text-sm leading-relaxed">
        Get our best home decor ideas and travel tips delivered weekly. No spam, ever.
      </p>

      {status === "success" ? (
        <div className="inline-flex items-center gap-2 bg-white border border-amber-200 rounded-xl px-6 py-3">
          <CheckCircle className="w-4 h-4 text-amber-600" />
          <span className="text-amber-800 font-medium text-sm">
            You're in! Check your inbox.
          </span>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3 max-w-sm mx-auto">
          <div className="flex-1">
            <input
              type="email"
              value={email}
              onChange={(e) => { setEmail(e.target.value); setStatus("idle"); setErrorMsg(""); }}
              placeholder="your@email.com"
              className={cn(
                "w-full px-4 py-2.5 rounded-xl border bg-white text-stone-800 text-sm placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-amber-300 transition-all",
                status === "error" ? "border-red-300" : "border-stone-200",
              )}
            />
            {errorMsg && (
              <p className="text-xs text-red-600 text-left mt-1 flex items-center gap-1">
                <AlertCircle className="w-3 h-3" />{errorMsg}
              </p>
            )}
          </div>
          <button
            type="submit"
            disabled={status === "loading"}
            className="bg-amber-700 hover:bg-amber-800 disabled:opacity-60 text-white text-sm font-medium px-5 py-2.5 rounded-xl transition-colors flex items-center gap-2 justify-center"
          >
            {status === "loading" ? <Loader2 className="w-4 h-4 animate-spin" /> : <>Subscribe <ArrowRight className="w-4 h-4" /></>}
          </button>
        </form>
      )}
    </div>
  );
}
