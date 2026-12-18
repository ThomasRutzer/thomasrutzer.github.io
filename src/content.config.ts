import { caseSchema } from "@features/cases/case-schema";
import { glob } from "astro/loaders";
import { z } from "astro/zod";
import { defineCollection } from "astro:content";

const caseCollection = defineCollection({
  loader: glob({ base: "./src/content/cases", pattern: "**/*.json" }),
  // `images` is added here, not in `caseSchema`: `image()` only exists in the
  // collection's schema context, and the catalog island must not depend on it.
  schema: ({ image }) =>
    caseSchema.extend({
      images: z
        .array(
          z.object({
            src: image(),
            alt: z.string(),
            /** Set when the image is not Thomas' own; listed on the Credits page. */
            credit: z
              .object({
                label: z.string(),
                url: z.url().optional(),
                /** What the image shows or where it was used, e.g. "Photo". */
                note: z.string().optional(),
              })
              .optional(),
          }),
        )
        .optional(),
    }),
});

export const collections = {
  cases: caseCollection,
};
