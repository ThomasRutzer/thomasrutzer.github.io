import { useCallback, useEffect, useState } from "react";
import { parseFilterState, serializeFilterState } from "./filters/engine";
import type { Filter, FilterConfiguration } from "./filters/model";

/** Free text search. Reserved: no filter field may be called `q`. */
const TEXT_PARAM = "q";

export type CatalogUrlState = {
  text: string;
  filters: Filter[];
  /** Parse errors from the URL, e.g. an unknown status. */
  errors: string[];
};

const EMPTY: CatalogUrlState = { text: "", filters: [], errors: [] };

/** Reads `?q=…&status=deployed&featured=-true` into text and filters. */
export function readCatalogUrl(
  search: string,
  configuration: FilterConfiguration,
): CatalogUrlState {
  const params = new URLSearchParams(search);
  const state = Object.fromEntries(
    configuration.fields.map(({ field }) => [field, params.getAll(field)]),
  );
  return {
    text: params.get(TEXT_PARAM)?.trim() ?? "",
    ...parseFilterState(state, configuration),
  };
}

/** Builds the query string (without `?`) for text and filters. */
export function writeCatalogUrl(
  text: string,
  filters: readonly Filter[],
  configuration: FilterConfiguration,
): string {
  const params = new URLSearchParams();
  if (text.trim()) params.set(TEXT_PARAM, text.trim());
  for (const [field, values] of Object.entries(
    serializeFilterState(filters, configuration),
  )) {
    for (const value of values) params.append(field, value);
  }
  return params.toString();
}

/**
 * The catalog's state, kept in the URL. Changes replace the current history
 * entry (no new entry per filter change). Browser back / forward and
 * ClientRouter navigations re-read it.
 *
 * The first render is always empty, so server and client markup match: the
 * URL filters apply right after hydration.
 */
export function useCatalogUrl(configuration: FilterConfiguration) {
  const [state, setState] = useState<CatalogUrlState>(EMPTY);

  useEffect(() => {
    const read = () =>
      setState(readCatalogUrl(window.location.search, configuration));
    read();
    window.addEventListener("popstate", read);
    document.addEventListener("astro:after-swap", read);
    return () => {
      window.removeEventListener("popstate", read);
      document.removeEventListener("astro:after-swap", read);
    };
  }, [configuration]);

  const commit = useCallback(
    (text: string, filters: Filter[]) => {
      const query = writeCatalogUrl(text, filters, configuration);
      const url = new URL(window.location.href);
      url.search = query;
      // Keep history.state: Astro's ClientRouter stores its own data there.
      window.history.replaceState(window.history.state, "", url);
      setState({ text: text.trim(), filters, errors: [] });
    },
    [configuration],
  );

  const reset = useCallback(() => commit("", []), [commit]);

  return { ...state, commit, reset };
}
