import { useEffect } from "react";
import type { Post } from "@/lib/content";

interface RichPinsHeadProps {
  post: Post;
  pinImageUrl: string;
}

/**
 * Inject Pinterest Rich Pin meta tags into <head> for the current post.
 * Uses Open Graph + article tags which Pinterest reads as Article Rich Pins.
 */
export function RichPinsHead({ post, pinImageUrl }: RichPinsHeadProps) {
  useEffect(() => {
    const tags: Array<[string, string, string]> = [
      ["property", "og:type", "article"],
      ["property", "og:title", post.title],
      ["property", "og:description", post.description],
      ["property", "og:image", pinImageUrl],
      ["property", "og:image:width", "1000"],
      ["property", "og:image:height", "1500"],
      ["property", "og:image:alt", post.title],
      ["property", "article:published_time", post.date],
      ["property", "article:author", "The Daily Curator"],
      ["property", "article:section", post.niche],
      ["name", "description", post.description],
      ["name", "pinterest-rich-pin", "true"],
      ["name", "twitter:card", "summary_large_image"],
      ["name", "twitter:title", post.title],
      ["name", "twitter:description", post.description],
      ["name", "twitter:image", pinImageUrl],
    ];

    const created: HTMLMetaElement[] = [];
    for (const [attr, key, value] of tags) {
      const tag = document.createElement("meta");
      tag.setAttribute(attr, key);
      tag.setAttribute("content", value);
      tag.setAttribute("data-rich-pin", "1");
      document.head.appendChild(tag);
      created.push(tag);
    }

    return () => {
      for (const t of created) t.remove();
    };
  }, [post.title, post.description, post.date, post.niche, pinImageUrl]);

  return null;
}
