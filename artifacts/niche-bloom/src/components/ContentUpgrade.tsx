import { useState } from "react";
import { Download, CheckCircle, Loader2 } from "lucide-react";

interface ContentUpgradeProps {
  title: string;
  description: string;
  fileName?: string;
  buttonLabel?: string;
}

export function ContentUpgrade({
  title,
  description,
  fileName = "checklist.pdf",
  buttonLabel = "Send Me the Checklist",
}: ContentUpgradeProps) {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "done">("idle");

  const handle = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return;
    setStatus("loading");
    setTimeout(() => {
      console.log("[ContentUpgrade] capture:", { email, fileName });
      setStatus("done");
    }, 700);
  };

  return (
    <aside className="my-10 rounded-2xl border-2 border-amber-200 bg-gradient-to-br from-amber-50 to-orange-50 p-6 sm:p-8">
      <div className="flex items-start gap-4">
        <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-amber-700 text-white flex items-center justify-center">
          <Download className="w-6 h-6" />
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-serif text-xl font-semibold text-stone-900 mb-1">{title}</h3>
          <p className="text-sm text-stone-600 mb-4">{description}</p>

          {status === "done" ? (
            <div className="flex items-center gap-2 text-sm text-amber-800 font-medium">
              <CheckCircle className="w-4 h-4 text-amber-600" />
              Sent! Check your inbox for {fileName}.
            </div>
          ) : (
            <form onSubmit={handle} className="flex flex-col sm:flex-row gap-2">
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
                disabled={status === "loading"}
                className="bg-amber-700 hover:bg-amber-800 disabled:opacity-60 text-white text-sm font-semibold px-5 py-2.5 rounded-lg whitespace-nowrap flex items-center gap-2 justify-center"
              >
                {status === "loading" ? <Loader2 className="w-4 h-4 animate-spin" /> : buttonLabel}
              </button>
            </form>
          )}
        </div>
      </div>
    </aside>
  );
}
