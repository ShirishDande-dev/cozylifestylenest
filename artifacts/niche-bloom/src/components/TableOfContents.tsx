import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { List } from "lucide-react";

interface TocItem {
  id: string;
  text: string;
  level: number;
}

interface TableOfContentsProps {
  content: string;
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .trim();
}

function extractHeadings(content: string): TocItem[] {
  const lines = content.split("\n");
  const items: TocItem[] = [];
  for (const line of lines) {
    const m2 = line.match(/^##\s+(.+)$/);
    if (m2) {
      items.push({ id: slugify(m2[1]), text: m2[1], level: 2 });
      continue;
    }
    const m3 = line.match(/^###\s+(.+)$/);
    if (m3) {
      items.push({ id: slugify(m3[1]), text: m3[1], level: 3 });
    }
  }
  return items;
}

export function TableOfContents({ content }: TableOfContentsProps) {
  const headings = extractHeadings(content);
  const [activeId, setActiveId] = useState<string>("");
  const observerRef = useRef<IntersectionObserver | null>(null);

  useEffect(() => {
    if (headings.length === 0) return;

    observerRef.current = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        }
      },
      { rootMargin: "-20% 0% -70% 0%" },
    );

    for (const h of headings) {
      const el = document.getElementById(h.id);
      if (el) observerRef.current.observe(el);
    }

    return () => observerRef.current?.disconnect();
  }, [content]);

  if (headings.length === 0) return null;

  const handleClick = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <nav className="bg-stone-50 border border-stone-200 rounded-2xl p-5">
      <div className="flex items-center gap-2 mb-4">
        <List className="w-4 h-4 text-stone-500" />
        <h3 className="text-xs font-semibold uppercase tracking-wider text-stone-500">
          In This Article
        </h3>
      </div>
      <ol className="space-y-1">
        {headings.map((h) => (
          <li key={h.id}>
            <button
              onClick={() => handleClick(h.id)}
              className={cn(
                "w-full text-left text-sm leading-snug py-1 transition-colors rounded",
                h.level === 3 && "pl-4",
                activeId === h.id
                  ? "text-amber-700 font-medium"
                  : "text-stone-500 hover:text-stone-800",
              )}
            >
              {h.text}
            </button>
          </li>
        ))}
      </ol>
    </nav>
  );
}

// Returns the processed content with id anchors embedded in heading elements
export function headingId(text: string): string {
  return slugify(text);
}
