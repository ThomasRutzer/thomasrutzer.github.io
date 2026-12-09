import Count from "./Count";
import FilterForm from "./FilterForm";
import { catalogFilters } from "./filters/fields";
import { useCatalogUrl } from "./url-state";
import { useCatalogResults, type SearchableEntry } from "./use-catalog-results";
import "./Catalog.css";

interface Props {
  entries: SearchableEntry[];
}

export default function Catalog({ entries }: Props) {
  const { text, filters, errors, commit, reset } = useCatalogUrl();
  const results = useCatalogResults(entries, text, filters, catalogFilters);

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
