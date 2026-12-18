import { haptics } from "@lib/haptics";
import { hoverFocusSFX } from "@lib/sfx";
import type { Filter, FilterField } from "./filters/model";

type Props = {
  filter: Filter;
  definition: FilterField;
  onToggleNegate(): void;
  onRemove(): void;
};

/** One active filter: "Status is [not] deployed", with a switch and a remove key. */
export default function FilterChip({
  filter,
  definition,
  onToggleNegate,
  onRemove,
}: Props) {
  const value = definition.format(filter.value);
  return (
    <li data-negate={filter.negate || undefined}>
      <span>{definition.label}</span>
      <label>
        is
        <input
          type="checkbox"
          role="switch"
          checked={filter.negate}
          aria-label={`${definition.label}: is not ${value}`}
          onChange={() => {
            haptics(filter.negate ? "toggle-off" : "toggle-on");
            onToggleNegate();
          }}
          {...hoverFocusSFX}
        />
        not
      </label>
      <b>{value}</b>
      <button
        type="button"
        data-variant="ghost"
        aria-label={`Remove filter: ${definition.label} is ${filter.negate ? "not " : ""}${value}`}
        onClick={() => {
          haptics("toggle-off");
          onRemove();
        }}
        {...hoverFocusSFX}
      >
        ×
      </button>
    </li>
  );
}
