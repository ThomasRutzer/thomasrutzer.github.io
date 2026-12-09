import { getCollection, type CollectionEntry } from "astro:content";
import { spanOf, type Span } from "./views/timeline";

export type CatalogCase = {
  case: CollectionEntry<"cases">;
  index: number;
  span: Span;
};

/**
 * Every Case in catalog order, newest first
 */
export async function getCatalogCases(): Promise<CatalogCase[]> {
  const now = new Date();
  const cases = (await getCollection("cases")).sort(
    (a, b) => b.data.startDate.getTime() - a.data.startDate.getTime(),
  );

  return cases.map((c, index) => ({
    case: c,
    index,
    span: spanOf(c.data.startDate, c.data.endDate, now),
  }));
}
