import { useCatalogUrl } from "../../url-state";
import { matchesFilters } from "../engine";
import { catalogFilters } from "../fields";
import type { Filter } from "../model";

type Props = {
  /** Plain case data: only the filtered fields and a title. */
  entries: (Record<string, unknown> & { title: string })[];
};

/**
 * Dev only: every catalog filter's editor, fed with the real cases. The
 * filters live in the URL, so reload, back and forward can be tried here.
 */
export default function EditorSandbox({ entries }: Props) {
  const { text, filters, errors, commit, reset } =
    useCatalogUrl(catalogFilters);

  const setFilter = (field: string, next: Filter | undefined) =>
    commit(text, [
      ...filters.filter((filter) => filter.field !== field),
      ...(next ? [next] : []),
    ]);

  const matching = entries.filter((entry) =>
    matchesFilters(entry, filters, catalogFilters),
  );

  return (
    <div data-editor-sandbox>
      {catalogFilters.fields.map(({ field, Editor }) => {
        const existing = filters.find((filter) => filter.field === field);
        return (
          <Editor
            key={field}
            value={existing?.value}
            negate={existing?.negate ?? false}
            fieldValues={entries.map((entry) => entry[field])}
            onCommit={(value, negate) =>
              setFilter(field, { field, value, negate })
            }
            onClear={() => setFilter(field, undefined)}
            onCancel={() => {}}
          />
        );
      })}
      <p>
        Showing <output>{matching.length}</output> of {entries.length}:{" "}
        {matching.map((entry) => entry.title).join(", ")}
        {errors.length > 0 && ` · URL errors: ${errors.join(" ")}`}
      </p>
      <button type="button" data-ui="key" onClick={reset}>
        Reset
      </button>
    </div>
  );
}
