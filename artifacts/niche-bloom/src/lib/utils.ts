import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import type { SyntheticEvent } from "react"

export function fallbackImage(event: SyntheticEvent<HTMLImageElement>): void {
  const img = event.currentTarget;
  if (img.dataset.fallbackApplied) return;
  img.dataset.fallbackApplied = "1";
  img.src = "/opengraph.jpg";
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
