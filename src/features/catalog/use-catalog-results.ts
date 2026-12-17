import Fuse from "fuse.js";
import { useMemo } from "react";
import { matchesFilters } from "./filters/engine";
import type { Filter, FilterConfiguration } from "./filters/model";

export interface SearchableEntry {
  id: string;
  title: string;
  description?: string;
  techHighlights: string[];
  data: Record<string, unknown>;
}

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
        keys: ["title"],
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
