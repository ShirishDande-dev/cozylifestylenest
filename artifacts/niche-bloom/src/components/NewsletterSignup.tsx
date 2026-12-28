import { useState } from "react";
import { Mail, ArrowRight } from "lucide-react";

export function NewsletterSignup() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      setSubmitted(true);
    }
  };

  return (
    <section className="bg-amber-50 border border-amber-100 rounded-2xl p-8 md:p-12 text-center">
      <div className="flex justify-center mb-4">
        <div className="w-12 h-12 bg-amber-100 rounded-full flex items-center justify-center">
          <Mail className="w-6 h-6 text-amber-700" />
        </div>
      </div>
      <h2 className="font-serif text-2xl md:text-3xl font-semibold text-stone-900 mb-3">
        Stay Inspired
      </h2>
      <p className="text-stone-500 max-w-md mx-auto mb-8 text-sm leading-relaxed">
        Get our best home decor ideas and travel tips delivered weekly. No spam, ever. Just beautiful, actionable content.
      </p>

      {submitted ? (
        <div className="bg-white border border-amber-200 rounded-xl px-6 py-4 inline-block">
          <p className="text-amber-800 font-medium text-sm">
            You're in! Check your inbox for a confirmation.
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3 max-w-sm mx-auto">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="your@email.com"
            required
            className="flex-1 px-4 py-2.5 rounded-xl border border-stone-200 bg-white text-stone-800 text-sm placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-amber-300"
          />
          <button
            type="submit"
            className="bg-amber-700 hover:bg-amber-800 text-white text-sm font-medium px-5 py-2.5 rounded-xl transition-colors flex items-center gap-2 justify-center"
          >
            Subscribe <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      )}
    </section>
  );
}
