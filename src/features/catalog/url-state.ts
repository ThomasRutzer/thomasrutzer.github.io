import { atom, onMount } from "nanostores";
import { useSyncExternalStore } from "react";
import { parseFilterState, serializeFilterState } from "./filters/engine";
import { catalogFilters } from "./filters/fields";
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
 * The catalog's search and filters, shared by its islands (the filter form
 * and the entries): one nanostore, as in Astro's "Share state between
 * islands" recipe. The URL is its source: it is read once the first island
 * subscribes, and again on back, forward and Astro page swaps.
 */
export const $catalogUrl = atom<CatalogUrlState>(EMPTY);

onMount($catalogUrl, () => {
  const read = () =>
    $catalogUrl.set(readCatalogUrl(window.location.search, catalogFilters));
  read();
  window.addEventListener("popstate", read);
  document.addEventListener("astro:after-swap", read);
  return () => {
    window.removeEventListener("popstate", read);
    document.removeEventListener("astro:after-swap", read);
  };
});

/** Writes text and filters to the URL and the store. */
export function commitCatalogUrl(text: string, filters: Filter[]) {
  const url = new URL(window.location.href);
  url.search = writeCatalogUrl(text, filters, catalogFilters);
  // Keep history.state: Astro's ClientRouter stores its own data there.
  window.history.replaceState(window.history.state, "", url);
  $catalogUrl.set({ text: text.trim(), filters, errors: [] });
}

export const resetCatalogUrl = () => commitCatalogUrl("", []);

const subscribe = (onChange: () => void) => $catalogUrl.listen(onChange);
const getSnapshot = () => $catalogUrl.get();
// Islands hydrate in any order, but each one's first render must match the
// server HTML: unfiltered. React re-renders with the URL state right after.
const getServerSnapshot = () => EMPTY;

/**
 * The shared catalog state in a React island. Not `useStore` from
 * `@nanostores/react`: it hydrates with the store's current value, so an
 * island hydrating after the URL was read would not match its server HTML.
 */
export function useCatalogUrl() {
  const state = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  return { ...state, commit: commitCatalogUrl, reset: resetCatalogUrl };
}
