import { haptics } from "@lib/haptics";
import { hoverFocusSFX } from "@lib/sfx";
import { useMemo, type ReactNode } from "react";
import { catalogFilters } from "./filters/fields";
import { useCatalogUrl } from "./url-state";
import { useCatalogResults, type SearchableEntry } from "./use-catalog-results";
import "./EntryList.css";

export interface CatalogEntry extends SearchableEntry {
  href: string;
  /** Name of the Astro slot holding the pre-rendered Entry (Entry.astro). */
  slot: string;
}

interface Props {
  /** All entries, in catalog order. */
  entries: CatalogEntry[];
  [slot: string]: unknown;
}

export default function EntryList({ entries, ...slots }: Props) {
  const { text, filters } = useCatalogUrl();
  const results = useCatalogResults(entries, text, filters, catalogFilters);

  // The first render plays every entry (as the server did); the URL filters
  // mute the rest right after hydration.
  const playing = useMemo(
    () => new Set(results.map((entry) => entry.id)),
    [results],
  );

  return (
    <ol aria-label="Entries" data-entry-list>
      {entries.map((entry) => (
        <li
          key={entry.id}
          data-entry-row
          data-case-id={entry.id}
          data-muted={!playing.has(entry.id) || undefined}
        >
          {slots[entry.slot] as ReactNode}
          <a
            href={entry.href}
            aria-label={`More about ${entry.title}`}
            onClick={() => haptics("open")}
            {...hoverFocusSFX}
          >
            More +
          </a>
        </li>
      ))}
    </ol>
  );
}
