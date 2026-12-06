import FilterForm from "./FilterForm";
import { catalogFilters } from "./filters/fields";
import { useCatalogUrl } from "./url-state";
import { useCatalogResults, type SearchableEntry } from "./use-catalog-results";
import type { Span } from "./views/timeline";
import "./Catalog.css";

export interface CatalogEntry extends SearchableEntry {
  href: string;
  /** Name of the Astro slot holding this entry's pre-rendered track. */
  slot: string;
  /** The entry's time on the arrangement's axis. */
  span: Span;
}

interface Props {
  entries: CatalogEntry[];
}

export default function Catalog({ entries }: Props) {
  const { text, filters, errors, commit, reset } =
    useCatalogUrl(catalogFilters);
  const results = useCatalogResults(entries, text, filters, catalogFilters);

  /** A field's values across all entries, for the drawer's counts. */
  const fieldValues = (field: string) =>
    entries.map((entry) => entry.data[field]);

  const count = `${results.length} of ${entries.length} ${entries.length === 1 ? "entry" : "entries"}`;

  return (
    <div data-catalog>
      <FilterForm
        configuration={catalogFilters}
        text={text}
        filters={filters}
        urlErrors={errors}
        fieldValues={fieldValues}
        status={count}
        onCommit={commit}
        onReset={reset}
      />
    </div>
  );
}
