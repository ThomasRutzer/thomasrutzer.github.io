import { caseSchema } from "@features/cases/case-schema";
import { defineFilters } from "./filter-types";

/** The catalog's filters. Each field's editor follows from its type in the schema. */
export const catalogFilters = defineFilters(caseSchema, {
  status: { label: "Status", hotkey: "S" },
  featured: { label: "Featured" },
});
