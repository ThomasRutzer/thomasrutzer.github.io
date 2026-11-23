import { caseSchema } from "@features/cases/case-schema";
import { glob } from "astro/loaders";
import { defineCollection } from "astro:content";

const caseCollection = defineCollection({
  loader: glob({ base: "./src/content/cases", pattern: "**/*.json" }),
  schema: caseSchema,
});

export const collections = {
  cases: caseCollection,
};
