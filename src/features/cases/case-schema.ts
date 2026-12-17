import { z } from "astro/zod";

/** A tag's side of the work: architecture (purple) or engineering (yellow). */
export const tagTypeSchema = z.enum(["architecture", "engineering"]);

/** What a case link points to. */
export const linkTagSchema = z.enum(["live", "source"]);

/**
 * The case collection schema. It lives apart from `content.config.ts` so the
 * catalog island can import it without pulling in `astro:content` or the
 * `glob` loader. It is also the catalog's schema: filters are configured
 * from it.
 */
export const caseSchema = z.object({
  title: z.string(),
  description: z.string().optional(),
  startDate: z.string().transform((str) => new Date(str)),
  endDate: z
    .string()
    .transform((str) => new Date(str))
    .optional(),
  by: z.union([z.string(), z.object({ label: z.string(), url: z.url() })]),
  tags: z
    .array(
      z.object({
        label: z.string(),
        type: tagTypeSchema,
      }),
    )
    .optional(),
  icon: z.enum(["twin", "orbit", "eclipse"]),
  links: z
    .array(
      z.object({
        url: z.url(),
        tag: linkTagSchema,
        /** Shown instead of the URL. */
        label: z.string().optional(),
      }),
    )
    .optional(),
  stats: z
    .array(z.object({ value: z.string(), label: z.string() }))
    .max(4)
    .optional(),
  status: z.enum(["planned", "progress", "deployed", "archived"]),
  /** A missing value counts as `false`. */
  featured: z.boolean().optional(),
  businessCase: z
    .array(
      z.object({
        label: z.string(),
        value: z.string(),
        progress: z.number().min(0).max(100),
      }),
    )
    .optional(),
  team: z
    .array(
      z.object({
        label: z.string(),
        value: z.string(),
        progress: z.number().min(0).max(100),
      }),
    )
    .optional(),
  /** Free-text lines on what stands out technically. */
  techHighlights: z.array(z.string()),
  /** The technologies used, one name each (e.g. "Astro", "xState"). */
  stack: z.array(z.string()).optional(),
});
