import { z } from "zod";
import { getAllNicheIds } from "@/config/niches";

const nicheIds = getAllNicheIds() as [string, ...string[]];

export const FrontmatterSchema = z.object({
  title: z
    .string()
    .min(10, "Title too short")
    .max(80, "Title too long (aim for 50–70 chars)"),

  slug: z
    .string()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug must be URL-friendly (lowercase, hyphens only)"),

  niche: z.enum(nicheIds, {
    errorMap: () => ({
      message: `Niche must be one of: ${nicheIds.join(", ")}`,
    }),
  }),

  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be YYYY-MM-DD format"),

  updatedDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Updated date must be YYYY-MM-DD format")
    .optional(),

  description: z
    .string()
    .min(100, "Description too short (aim for 150–170 chars)")
    .max(200, "Description too long (aim for 150–170 chars)"),

  tags: z
    .array(z.string().min(1))
    .min(1, "At least one tag required")
    .max(5, "Maximum 5 tags"),

  coverImage: z.string().url("Cover image must be a valid URL"),

  readTime: z.string().optional(),

  affiliateLinks: z
    .array(
      z.object({
        product: z.string().min(1),
        url: z.string().url("Affiliate URL must be valid"),
        disclosure: z.string().min(1).optional(),
      }),
    )
    .optional(),

  pinterestImage: z.string().url().optional(),

  seoKeyword: z.string().min(2, "SEO keyword required").optional(),

  status: z
    .enum(["draft", "published", "scheduled"])
    .default("draft"),

  category: z.string().optional(),
});

export type Frontmatter = z.infer<typeof FrontmatterSchema>;

export type FrontmatterInput = z.input<typeof FrontmatterSchema>;

export function validateFrontmatter(
  data: Record<string, unknown>,
): { success: true; data: Frontmatter } | { success: false; errors: string[] } {
  const result = FrontmatterSchema.safeParse(data);
  if (result.success) {
    return { success: true, data: result.data };
  }
  const errors = result.error.errors.map(
    (e) => `${e.path.join(".")}: ${e.message}`,
  );
  return { success: false, errors };
}
