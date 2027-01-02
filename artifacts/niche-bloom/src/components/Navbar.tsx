import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Menu, X, Feather } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { NICHES } from "@/config/niches";
import { useNicheConfig } from "@/hooks/useNicheConfig";

export function Navbar() {
  const [open, setOpen] = useState(false);
  const [location] = useLocation();
  const nicheConfig = useNicheConfig();

  const logoText = nicheConfig?.logoText ?? "The Daily Curator";
  const brandColor = nicheConfig?.brandColor ?? "#b45309";

  const isActive = (path: string) => {
    if (path === "/") return location === "/";
    return location.startsWith(path);
  };

  const linkStyle = (path: string) =>
    isActive(path)
      ? { color: brandColor }
      : undefined;

  const linkClass = (path: string) =>
    `text-sm font-medium transition-colors ${
      isActive(path) ? "" : "text-stone-600 hover:text-stone-900"
    }`;

  return (
    <header className="sticky top-0 z-50 bg-stone-50/95 backdrop-blur-sm border-b border-stone-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">

        {/* Logo */}
        <Link
          href="/"
          className="flex items-center gap-2 text-stone-800 hover:opacity-80 transition-opacity"
        >
          <Feather className="w-5 h-5" style={{ color: brandColor }} />
          <span
            className="font-serif text-xl font-semibold tracking-tight transition-colors"
            style={{ color: nicheConfig ? brandColor : undefined }}
          >
            {logoText}
          </span>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden md:flex items-center gap-6">
          {nicheConfig ? (
            <>
              <Link
                href="/"
                className="text-sm font-medium text-stone-500 hover:text-stone-800 transition-colors"
              >
                ← All Topics
              </Link>
              {NICHES.map((n) => (
                <Link
                  key={n.id}
                  href={`/sites/${n.id}`}
                  className={linkClass(`/sites/${n.id}`)}
                  style={linkStyle(`/sites/${n.id}`)}
                >
                  {n.name}
                </Link>
              ))}
            </>
          ) : (
            <>
              <Link
                href="/"
                className={linkClass("/")}
                style={linkStyle("/")}
              >
                Home
              </Link>
              {NICHES.map((n) => (
                <Link
                  key={n.id}
                  href={`/sites/${n.id}`}
                  className={linkClass(`/sites/${n.id}`)}
                  style={linkStyle(`/sites/${n.id}`)}
                >
                  {n.name}
                </Link>
              ))}
            </>
          )}
        </nav>

        {/* Mobile hamburger */}
        <button
          className="md:hidden p-2 text-stone-600 hover:text-stone-900"
          onClick={() => setOpen(!open)}
          aria-label="Toggle menu"
        >
          <AnimatePresence mode="wait" initial={false}>
            {open ? (
              <motion.span
                key="close"
                initial={{ rotate: -90, opacity: 0 }}
                animate={{ rotate: 0, opacity: 1 }}
                exit={{ rotate: 90, opacity: 0 }}
                transition={{ duration: 0.15 }}
                className="block"
              >
                <X className="w-5 h-5" />
              </motion.span>
            ) : (
              <motion.span
                key="open"
                initial={{ rotate: 90, opacity: 0 }}
                animate={{ rotate: 0, opacity: 1 }}
                exit={{ rotate: -90, opacity: 0 }}
                transition={{ duration: 0.15 }}
                className="block"
              >
                <Menu className="w-5 h-5" />
              </motion.span>
            )}
          </AnimatePresence>
        </button>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22, ease: "easeInOut" }}
            className="md:hidden bg-stone-50 border-b border-stone-200 overflow-hidden"
          >
            <div className="px-4 py-4 space-y-1">
              <Link
                href="/"
                onClick={() => setOpen(false)}
                className="block px-3 py-2 rounded-lg text-sm font-medium text-stone-700 hover:bg-stone-100 transition-colors"
              >
                Home
              </Link>
              {NICHES.map((n) => (
                <Link
                  key={n.id}
                  href={`/sites/${n.id}`}
                  onClick={() => setOpen(false)}
                  className="block px-3 py-2 rounded-lg text-sm font-medium text-stone-700 hover:bg-stone-100 transition-colors"
                  style={
                    isActive(`/sites/${n.id}`) ? { color: brandColor } : undefined
                  }
                >
                  {n.name}
                </Link>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
