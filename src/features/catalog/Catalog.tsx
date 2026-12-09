import Count from "./Count";
import FilterForm from "./FilterForm";
import { catalogFilters } from "./filters/fields";
import { useCatalogUrl } from "./url-state";
import { useCatalogResults, type SearchableEntry } from "./use-catalog-results";
import "./Catalog.css";

interface Props {
  entries: SearchableEntry[];
}

/**
 * The catalog's filter form and search. Its state lives in the shared store
 * in url-state, so the Tracks island shows what the form selects.
 */
export default function Catalog({ entries }: Props) {
  const { text, filters, errors, commit, reset } = useCatalogUrl();
  const results = useCatalogResults(entries, text, filters, catalogFilters);

  /** A field's values across all entries, for the drawer's counts. */
  const fieldValues = (field: string) =>
    entries.map((entry) => entry.data[field]);

  const count = (
    <>
      <Count value={results.length} /> of {entries.length}{" "}
      {entries.length === 1 ? "entry" : "entries"}
    </>
  );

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
