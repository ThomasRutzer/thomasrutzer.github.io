import { caseSchema, tagTypeSchema } from "@features/cases/case-schema";
import { z } from "astro/zod";
import { defineFilters } from "./filter-types";

/**
 * The case schema plus fields derived for the catalog. `type` collects the
 * tags' types, so architecture and engineering filter like any enum.
 */
export const catalogSchema = caseSchema.extend({
  type: z.array(tagTypeSchema).optional(),
});

type CaseData = z.output<typeof caseSchema>;

/** A case's filtered fields, as plain JSON for the island. */
export function catalogData(data: CaseData): Record<string, unknown> & {
  type: z.output<typeof tagTypeSchema>[];
} {
  return {
    status: data.status,
    featured: data.featured ?? false,
    type: [...new Set(data.tags?.map((tag) => tag.type))],
  };
}

/** The catalog's filters. Each field's editor follows from its type in the schema. */
export const catalogFilters = defineFilters(catalogSchema, {
  status: { label: "Status", hotkey: "S" },
  type: { label: "Bus", hotkey: "T" },
  featured: { label: "Featured" },
});
