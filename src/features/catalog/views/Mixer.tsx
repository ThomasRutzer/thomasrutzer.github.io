import type { Filter, FilterConfiguration } from "../filters/model";
import "./Mixer.css";

type Props = {
  configuration: FilterConfiguration;
  filters: readonly Filter[];
  /** A field's values across the entries the other filters leave, as levels. */
  fieldValues(field: string): unknown[];
  /** Sets (or with `undefined`, removes) a field's filter. */
  onFilter(field: string, filter: Filter | undefined): void;
};

/**
 * The mixing desk: every field's editor (faders and channels) side by side.
 * Solo and mute come from the editors; each mark's count is its level. The
 * drawer stays the keyboard shortcut path to the same editors.
 */
export default function Mixer({
  configuration,
  filters,
  fieldValues,
  onFilter,
}: Props) {
  return (
    <section aria-label="Mixing desk" data-mixer>
      {configuration.fields.map(({ field, Editor }) => {
        const existing = filters.find((filter) => filter.field === field);
        return (
          <Editor
            key={field}
            value={existing?.value}
            negate={existing?.negate ?? false}
            fieldValues={fieldValues(field)}
            onCommit={(value, negate) =>
              onFilter(field, { field, value, negate })
            }
            onClear={() => onFilter(field, undefined)}
            onCancel={() => {}}
          />
        );
      })}
    </section>
  );
}
