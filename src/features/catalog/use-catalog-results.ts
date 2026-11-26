import Fuse from "fuse.js";
import { useMemo } from "react";
import { matchesFilters } from "./filters/engine";
import type { Filter, FilterConfiguration } from "./filters/model";

/** What the catalog needs to filter and search an entry. */
export interface SearchableEntry {
  id: string;
  title: string;
  description?: string;
  tech: string[];
  /** The filtered fields' raw values, keyed by field. */
  data: Record<string, unknown>;
}

/**
 * The entries to show, as in the prototype: structured filters first, then
 * fuzzy search (Fuse) over what's left. While searching, the result is ranked
 * by relevance; otherwise it keeps the given order.
 */
export function useCatalogResults<T extends SearchableEntry>(
  entries: readonly T[],
  text: string,
  filters: readonly Filter[],
  configuration: FilterConfiguration,
): T[] {
  const filtered = useMemo(
    () =>
      entries.filter((entry) =>
        matchesFilters(entry.data, filters, configuration),
      ),
    [entries, filters, configuration],
  );

  const fuse = useMemo(
    () =>
      new Fuse(filtered, {
        keys: ["title", "description", "tech"],
        threshold: 0.3, // Lower is stricter.
        ignoreLocation: true, // Match anywhere in a long description.
      }),
    [filtered],
  );

  return useMemo(
    () => (text ? fuse.search(text).map((result) => result.item) : filtered),
    [text, fuse, filtered],
  );
}
