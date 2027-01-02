import type { JSX } from "react";
import { AffiliateLinkMDX } from "@/components/mdx/AffiliateLink";
import { ComparisonTableMDX } from "@/components/mdx/ComparisonTable";
import { ProsCons } from "@/components/mdx/ProsCons";
import { RecipeCard } from "@/components/mdx/RecipeCard";
import { FAQ } from "@/components/mdx/FAQ";
import { PinterestImageMDX } from "@/components/mdx/PinterestImage";
import { AdSlot } from "@/components/AdSlot";
import { ContentUpgrade } from "@/components/ContentUpgrade";
import { LockedContent } from "@/components/LockedContent";
import { PinterestPinButton } from "@/components/PinterestPinButton";
import { headingId } from "@/components/TableOfContents";

type Block =
  | { type: "h1" | "h2" | "h3" | "h4"; text: string }
  | { type: "paragraph"; text: string }
  | { type: "ul"; items: string[] }
  | { type: "ol"; items: string[] }
  | { type: "blockquote"; text: string }
  | { type: "hr" }
  | { type: "image"; src: string; alt: string; caption?: string }
  | { type: "table"; headers: string[]; rows: string[][] }
  | { type: "code"; lang: string; content: string }
  | { type: "component"; name: string; data: unknown };

const MDX_COMPONENTS = new Set([
  "affiliate-link",
  "comparison-table",
  "pros-cons",
  "recipe-card",
  "faq",
  "pinterest-image",
  "ad-slot",
  "content-upgrade",
  "locked-content",
]);

function parseBlocks(md: string): Block[] {
  const lines = md.split("\n");
  const blocks: Block[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    // Code fences (``` or MDX component fences)
    if (line.startsWith("```")) {
      const lang = line.slice(3).trim().toLowerCase();
      const contentLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].startsWith("```")) {
        contentLines.push(lines[i]);
        i++;
      }
      i++; // skip closing ```
      const content = contentLines.join("\n").trim();

      if (MDX_COMPONENTS.has(lang)) {
        try {
          const data = JSON.parse(content) as unknown;
          blocks.push({ type: "component", name: lang, data });
        } catch {
          blocks.push({ type: "code", lang, content });
        }
      } else {
        blocks.push({ type: "code", lang, content });
      }
      continue;
    }

    // HR
    if (/^(?:---+|\*\*\*+|___+)$/.test(line.trim())) {
      blocks.push({ type: "hr" });
      i++;
      continue;
    }

    // Headings
    const h4 = line.match(/^####\s+(.*)/);
    const h3 = line.match(/^###\s+(.*)/);
    const h2 = line.match(/^##\s+(.*)/);
    const h1 = line.match(/^#\s+(.*)/);
    if (h4) { blocks.push({ type: "h4", text: h4[1] }); i++; continue; }
    if (h3) { blocks.push({ type: "h3", text: h3[1] }); i++; continue; }
    if (h2) { blocks.push({ type: "h2", text: h2[1] }); i++; continue; }
    if (h1) { blocks.push({ type: "h1", text: h1[1] }); i++; continue; }

    // Blockquote
    if (line.startsWith("> ")) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].startsWith("> ")) {
        quoteLines.push(lines[i].slice(2));
        i++;
      }
      blocks.push({ type: "blockquote", text: quoteLines.join("\n") });
      continue;
    }

    // Unordered list
    if (/^[-*+]\s/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^[-*+]\s/.test(lines[i])) {
        items.push(lines[i].replace(/^[-*+]\s+/, ""));
        i++;
      }
      blocks.push({ type: "ul", items });
      continue;
    }

    // Ordered list
    if (/^\d+\.\s/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s/.test(lines[i])) {
        items.push(lines[i].replace(/^\d+\.\s+/, ""));
        i++;
      }
      blocks.push({ type: "ol", items });
      continue;
    }

    // Table (must have | separator on next line)
    if (
      line.startsWith("|") &&
      lines[i + 1] !== undefined &&
      /^\|[-| :]+\|$/.test(lines[i + 1])
    ) {
      const headers = line
        .split("|")
        .slice(1, -1)
        .map((h) => h.trim());
      i += 2; // skip header + separator
      const rows: string[][] = [];
      while (i < lines.length && lines[i].startsWith("|")) {
        rows.push(lines[i].split("|").slice(1, -1).map((c) => c.trim()));
        i++;
      }
      blocks.push({ type: "table", headers, rows });
      continue;
    }

    // Standalone image
    const imgMatch = line.match(/^!\[([^\]]*)\]\(([^)]+)\)\s*$/);
    if (imgMatch) {
      const caption = lines[i + 1]?.match(/^_([^_]+)_$/)
        ? lines[i + 1].replace(/^_|_$/g, "")
        : undefined;
      if (caption) i++;
      blocks.push({ type: "image", alt: imgMatch[1], src: imgMatch[2], caption });
      i++;
      continue;
    }

    // Empty line
    if (line.trim() === "") {
      i++;
      continue;
    }

    // Paragraph — accumulate until blank line or block element
    const paraLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() !== "" &&
      !lines[i].startsWith("#") &&
      !lines[i].startsWith("```") &&
      !lines[i].startsWith("> ") &&
      !/^[-*+]\s/.test(lines[i]) &&
      !/^\d+\.\s/.test(lines[i]) &&
      !lines[i].startsWith("|") &&
      !/^(?:---+|\*\*\*+)$/.test(lines[i].trim())
    ) {
      paraLines.push(lines[i]);
      i++;
    }
    if (paraLines.length > 0) {
      blocks.push({ type: "paragraph", text: paraLines.join(" ") });
    }
  }

  return blocks;
}

let _inlineKey = 0;
function nextKey() { return _inlineKey++; }

function parseInline(text: string): (string | JSX.Element)[] {
  const result: (string | JSX.Element)[] = [];
  // Combined pattern: **bold**, *italic*, `code`, [link](url), ![img](url)
  const pattern =
    /(\*\*([^*\n]+)\*\*|\*([^*\n]+)\*|`([^`]+)`|\[([^\]\n]+)\]\(([^)\n]+)\)|!\[([^\]\n]*)\]\(([^)\n]+)\))/g;

  let lastIndex = 0;
  let m: RegExpExecArray | null;

  while ((m = pattern.exec(text)) !== null) {
    if (m.index > lastIndex) {
      result.push(text.slice(lastIndex, m.index));
    }

    if (m[2] !== undefined) {
      result.push(<strong key={nextKey()}>{m[2]}</strong>);
    } else if (m[3] !== undefined) {
      result.push(<em key={nextKey()}>{m[3]}</em>);
    } else if (m[4] !== undefined) {
      result.push(
        <code
          key={nextKey()}
          className="bg-stone-100 text-stone-800 px-1.5 py-0.5 rounded text-sm font-mono"
        >
          {m[4]}
        </code>,
      );
    } else if (m[5] !== undefined && m[6] !== undefined) {
      const href = m[6];
      result.push(
        <a
          key={nextKey()}
          href={href}
          className="text-amber-700 hover:underline underline-offset-2"
          target={href.startsWith("http") ? "_blank" : undefined}
          rel={href.startsWith("http") ? "noopener noreferrer" : undefined}
        >
          {m[5]}
        </a>,
      );
    } else if (m[8] !== undefined) {
      result.push(
        <img
          key={nextKey()}
          src={m[8]}
          alt={m[7] ?? ""}
          className="inline-block max-w-full rounded"
        />,
      );
    }

    lastIndex = m.index + m[0].length;
  }

  if (lastIndex < text.length) {
    result.push(text.slice(lastIndex));
  }

  return result;
}

function renderInline(text: string): JSX.Element {
  const parts = parseInline(text);
  return <>{parts}</>;
}

function renderComponent(name: string, data: unknown, key: number): JSX.Element {
  try {
    switch (name) {
      case "affiliate-link":
        return <AffiliateLinkMDX key={key} data={data as AffiliateLinkData} />;
      case "comparison-table":
        return <ComparisonTableMDX key={key} data={data as ComparisonTableData} />;
      case "pros-cons":
        return <ProsCons key={key} data={data as ProsConsData} />;
      case "recipe-card":
        return <RecipeCard key={key} data={data as RecipeCardData} />;
      case "faq":
        return <FAQ key={key} data={data as FAQData} />;
      case "pinterest-image":
        return <PinterestImageMDX key={key} data={data as PinterestImageData} />;
      case "ad-slot": {
        const d = data as { variant?: "in-content" | "sidebar" | "leaderboard"; label?: string };
        return <AdSlot key={key} variant={d.variant ?? "in-content"} label={d.label} />;
      }
      case "content-upgrade": {
        const d = data as { title: string; description: string; fileName?: string; buttonLabel?: string };
        return <ContentUpgrade key={key} {...d} />;
      }
      case "locked-content": {
        const d = data as { preview: string; hiddenContent: string; unlockTitle?: string; unlockReason?: string };
        return <LockedContent key={key} {...d} />;
      }
      default:
        return (
          <div key={key} className="text-stone-400 text-sm italic my-4">
            Unknown component: {name}
          </div>
        );
    }
  } catch {
    return (
      <div key={key} className="bg-red-50 border border-red-200 rounded p-3 text-sm text-red-700 my-4">
        Error rendering component: {name}
      </div>
    );
  }
}

// Component data types
interface AffiliateLinkData {
  product: string;
  url: string;
  price?: string;
  rating?: number;
  image?: string;
  description?: string;
  disclosure?: string;
  cta?: string;
}

interface ComparisonTableData {
  title?: string;
  headers: string[];
  rows: string[][];
  highlightCol?: number;
}

interface ProsConsData {
  title?: string;
  pros: string[];
  cons: string[];
}

interface RecipeCardData {
  name: string;
  prepTime: string;
  cookTime: string;
  servings: string | number;
  calories?: number;
  ingredients: string[];
  instructions: string[];
  notes?: string;
}

interface FAQItem {
  q: string;
  a: string;
}

type FAQData = FAQItem[];

interface PinterestImageData {
  src: string;
  alt: string;
  caption?: string;
  description?: string;
}

export function renderMarkdown(content: string): JSX.Element[] {
  _inlineKey = 0;
  const blocks = parseBlocks(content);

  // Auto-inject an in-content ad slot right after the 2nd paragraph
  // (skip if the post already includes one explicitly)
  const hasManualAd = blocks.some(
    (b) => b.type === "component" && b.name === "ad-slot",
  );
  if (!hasManualAd) {
    let paragraphCount = 0;
    let injectAt = -1;
    for (let idx = 0; idx < blocks.length; idx++) {
      if (blocks[idx].type === "paragraph") {
        paragraphCount++;
        if (paragraphCount === 2) {
          injectAt = idx + 1;
          break;
        }
      }
    }
    if (injectAt > 0) {
      blocks.splice(injectAt, 0, {
        type: "component",
        name: "ad-slot",
        data: { variant: "in-content", label: "Sponsored" },
      });
    }
  }

  return blocks.map((block, i) => {
    switch (block.type) {
      case "h1":
        return (
          <h1
            key={i}
            id={headingId(block.text)}
            className="font-serif text-3xl font-semibold text-stone-900 mt-14 mb-4 scroll-mt-24"
          >
            {renderInline(block.text)}
          </h1>
        );
      case "h2":
        return (
          <h2
            key={i}
            id={headingId(block.text)}
            className="font-serif text-2xl font-semibold text-stone-900 mt-12 mb-4 scroll-mt-24"
          >
            {renderInline(block.text)}
          </h2>
        );
      case "h3":
        return (
          <h3
            key={i}
            id={headingId(block.text)}
            className="font-serif text-xl font-semibold text-stone-800 mt-8 mb-3 scroll-mt-24"
          >
            {renderInline(block.text)}
          </h3>
        );
      case "h4":
        return (
          <h4
            key={i}
            className="font-serif text-lg font-semibold text-stone-800 mt-6 mb-2"
          >
            {renderInline(block.text)}
          </h4>
        );
      case "paragraph":
        return (
          <p key={i} className="text-stone-600 leading-[1.85] text-base mb-6">
            {renderInline(block.text)}
          </p>
        );
      case "ul":
        return (
          <ul key={i} className="list-disc pl-6 mb-6 space-y-1.5">
            {block.items.map((item, j) => (
              <li key={j} className="text-stone-600 leading-relaxed">
                {renderInline(item)}
              </li>
            ))}
          </ul>
        );
      case "ol":
        return (
          <ol key={i} className="list-decimal pl-6 mb-6 space-y-1.5">
            {block.items.map((item, j) => (
              <li key={j} className="text-stone-600 leading-relaxed">
                {renderInline(item)}
              </li>
            ))}
          </ol>
        );
      case "blockquote":
        return (
          <blockquote
            key={i}
            className="border-l-4 border-amber-400 pl-5 py-1 my-6 bg-amber-50 rounded-r-xl"
          >
            <p className="text-stone-700 italic leading-relaxed text-base">
              {renderInline(block.text)}
            </p>
          </blockquote>
        );
      case "hr":
        return (
          <hr key={i} className="my-10 border-stone-200" />
        );
      case "image":
        return (
          <figure key={i} className="my-8 rounded-2xl overflow-hidden">
            <div className="group relative rounded-2xl overflow-hidden aspect-[3/2]">
              <img
                src={block.src}
                alt={block.alt}
                width={1200}
                height={800}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover rounded-2xl"
              />
              <PinterestPinButton
                imageUrl={block.src}
                description={block.alt || block.caption || "Saved from The Daily Curator"}
              />
            </div>
            {block.caption && (
              <figcaption className="text-center text-sm text-stone-400 mt-2 italic">
                {block.caption}
              </figcaption>
            )}
          </figure>
        );
      case "table":
        return (
          <div key={i} className="overflow-x-auto my-8">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="bg-stone-100">
                  {block.headers.map((h, j) => (
                    <th
                      key={j}
                      className="text-left px-4 py-2.5 font-semibold text-stone-700 border border-stone-200"
                    >
                      {renderInline(h)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {block.rows.map((row, j) => (
                  <tr key={j} className={j % 2 === 0 ? "bg-white" : "bg-stone-50"}>
                    {row.map((cell, k) => (
                      <td
                        key={k}
                        className="px-4 py-2.5 text-stone-600 border border-stone-200"
                      >
                        {renderInline(cell)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      case "code":
        return (
          <div key={i} className="my-6">
            {block.lang && (
              <div className="text-xs text-stone-400 bg-stone-800 px-4 py-1.5 rounded-t-lg font-mono">
                {block.lang}
              </div>
            )}
            <pre
              className={`bg-stone-900 text-stone-100 p-4 overflow-x-auto text-sm font-mono leading-relaxed ${block.lang ? "rounded-b-lg" : "rounded-lg"}`}
            >
              <code>{block.content}</code>
            </pre>
          </div>
        );
      case "component":
        return renderComponent(block.name, block.data, i);
      default:
        return <></>;
    }
  });
}
