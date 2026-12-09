import { useMemo, type ReactNode } from "react";
import { catalogFilters } from "./filters/fields";
import { DRAWER_HOTKEY, RESET_HOTKEY, withShortcut } from "./hotkeys";
import { useCatalogUrl } from "./url-state";
import { useCatalogResults, type SearchableEntry } from "./use-catalog-results";
import EntryList from "./views/EntryList";
import "./Entries.css";

export interface CatalogEntry extends SearchableEntry {
  href: string;
  slot: string;
}

interface Props {
  entries: CatalogEntry[];
  [slot: string]: unknown;
}

export default function Entries({ entries, silence, ...slots }: Props) {
  const { text, filters } = useCatalogUrl();
  const results = useCatalogResults(entries, text, filters, catalogFilters);

  // The first render plays every entry (as the server did); the URL filters
  // mute the rest right after hydration.
  const playing = useMemo(
    () => new Set(results.map((entry) => entry.id)),
    [results],
  );

  return (
    <section aria-label="Entries" data-entries>
      <EntryList
        playing={playing}
        items={entries.map((entry) => ({
          id: entry.id,
          href: entry.href,
          title: entry.title,
          entry: slots[entry.slot] as ReactNode,
        }))}
      />

      {results.length === 0 && (
        <div data-silence>
          <p>
            Silence. Nothing plays with these settings. Change a{" "}
            {withShortcut(" Filter", DRAWER_HOTKEY)}. or
            {withShortcut(" Reset", RESET_HOTKEY)}.
          </p>
        </div>
      )}
    </section>
  );
}
