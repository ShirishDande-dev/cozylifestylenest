import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import type { SyntheticEvent } from "react"

export function fallbackImage(event: SyntheticEvent<HTMLImageElement>): void {
  const img = event.currentTarget;
  if (img.dataset.fallbackApplied) return;
  img.dataset.fallbackApplied = "1";

  // Generate a distinct placeholder per post so a broken remote image never
  // collapses every card onto the same generic thumbnail.
  const title = (img.alt || "The Daily Curator").trim();
  const palette = ["#92400e", "#0c4a6e", "#14532d", "#7c2d12", "#4c1d95"];
  let hash = 0;
  for (let i = 0; i < title.length; i++) {
    hash = (hash * 31 + title.charCodeAt(i)) | 0;
  }
  const color = palette[Math.abs(hash) % palette.length];
  const label = title.slice(0, 58).replace(/[<>&"']/g, (c) =>
    ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;", "'": "&apos;" })[c] ?? c,
  );
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="533" viewBox="0 0 800 533"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${color}"/><stop offset="1" stop-color="#1c1917"/></linearGradient></defs><rect width="800" height="533" fill="url(#g)"/><text x="48" y="470" fill="#fff" font-family="Georgia,serif" font-size="34" font-weight="600">${label}</text></svg>`;
  img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export function nicheLabel(slug: string): string {
  const map: Record<string, string> = {
    "home-decor": "Home Decor",
    "budget-travel": "Budget Travel",
    "meal-prep": "Meal Prep",
  };
  return map[slug] ?? slug
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}
