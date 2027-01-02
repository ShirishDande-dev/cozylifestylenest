import { Router, type IRouter } from "express";
import { Resvg } from "@resvg/resvg-js";
import { createHash } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";

const router: IRouter = Router();

const PINS_DIR = path.resolve(
  process.cwd(),
  "..",
  "niche-bloom",
  "public",
  "images",
  "pins",
);

interface PinParams {
  title: string;
  brand: string;
  brandColor: string;
  niche: string;
  background?: string;
}

function escapeXml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function wrapTitle(title: string, maxCharsPerLine = 24): string[] {
  const words = title.split(/\s+/);
  const lines: string[] = [];
  let current = "";
  for (const w of words) {
    if ((current + " " + w).trim().length > maxCharsPerLine) {
      if (current) lines.push(current);
      current = w;
    } else {
      current = (current + " " + w).trim();
    }
  }
  if (current) lines.push(current);
  return lines.slice(0, 5);
}

function buildSvg(p: PinParams): string {
  const titleLines = wrapTitle(p.title);
  const lineHeight = 92;
  const startY = 750 - (titleLines.length * lineHeight) / 2;
  const bg = p.background
    ? `<image href="${escapeXml(p.background)}" x="0" y="0" width="1000" height="1500" preserveAspectRatio="xMidYMid slice" />
       <rect x="0" y="0" width="1000" height="1500" fill="rgba(0,0,0,0.45)" />`
    : `<rect x="0" y="0" width="1000" height="1500" fill="${escapeXml(p.brandColor)}" />
       <rect x="0" y="0" width="1000" height="1500" fill="url(#grad)" />`;

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="1500" viewBox="0 0 1000 1500">
  <defs>
    <linearGradient id="grad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="rgba(0,0,0,0)"/>
      <stop offset="100%" stop-color="rgba(0,0,0,0.35)"/>
    </linearGradient>
  </defs>
  ${bg}

  <!-- Top brand bar -->
  <rect x="60" y="60" width="280" height="60" rx="30" fill="${escapeXml(p.brandColor)}" />
  <text x="200" y="100" font-family="Georgia, serif" font-size="28" font-weight="700" fill="#ffffff" text-anchor="middle">${escapeXml(p.brand)}</text>

  <!-- Niche label -->
  <text x="500" y="380" font-family="Helvetica, Arial, sans-serif" font-size="32" font-weight="600" letter-spacing="6" fill="#ffffff" text-anchor="middle" opacity="0.9">${escapeXml(p.niche.toUpperCase())}</text>

  <!-- Decorative divider -->
  <line x1="420" y1="420" x2="580" y2="420" stroke="#ffffff" stroke-width="3" opacity="0.7"/>

  <!-- Title -->
  ${titleLines
    .map(
      (line, idx) =>
        `<text x="500" y="${startY + idx * lineHeight}" font-family="Georgia, serif" font-size="76" font-weight="700" fill="#ffffff" text-anchor="middle">${escapeXml(line)}</text>`,
    )
    .join("\n  ")}

  <!-- Bottom CTA -->
  <rect x="350" y="1320" width="300" height="80" rx="40" fill="#ffffff" />
  <text x="500" y="1372" font-family="Helvetica, Arial, sans-serif" font-size="28" font-weight="700" fill="${escapeXml(p.brandColor)}" text-anchor="middle">SAVE FOR LATER</text>

  <!-- Domain footer -->
  <text x="500" y="1450" font-family="Helvetica, Arial, sans-serif" font-size="22" fill="#ffffff" text-anchor="middle" opacity="0.8">nichebloom.com</text>
</svg>`;
}

router.get("/og/pinterest", async (req, res) => {
  const title = String(req.query.title ?? "Untitled Post");
  const brand = String(req.query.brand ?? "The Daily Curator");
  const brandColor = String(req.query.brandColor ?? "#92400e");
  const niche = String(req.query.niche ?? "Tips");
  const background = req.query.background
    ? String(req.query.background)
    : undefined;

  const params: PinParams = { title, brand, brandColor, niche, background };
  const cacheKey = createHash("sha1")
    .update(JSON.stringify(params))
    .digest("hex")
    .slice(0, 16);
  const fileName = `${cacheKey}.png`;
  const filePath = path.join(PINS_DIR, fileName);

  try {
    await fs.mkdir(PINS_DIR, { recursive: true });
    let buf: Buffer;
    try {
      buf = await fs.readFile(filePath);
    } catch {
      const svg = buildSvg(params);
      const resvg = new Resvg(svg, {
        fitTo: { mode: "width", value: 1000 },
        font: { loadSystemFonts: true },
      });
      buf = Buffer.from(resvg.render().asPng());
      await fs.writeFile(filePath, buf);
    }
    res.setHeader("Content-Type", "image/png");
    res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
    res.setHeader("X-Pin-Url", `/images/pins/${fileName}`);
    res.send(buf);
  } catch (err) {
    res.status(500).json({
      error: "Failed to generate pin image",
      message: err instanceof Error ? err.message : String(err),
    });
  }
});

export default router;
