import { getSFX } from "@lib/sfx";
import type { FilterEditorProps } from "../model";
import "./ChannelEditor.css";

type Props = FilterEditorProps<boolean, boolean | undefined> & {
  label: string;
};

const canHover = () => window.matchMedia("(hover: hover)").matches;
const hoverSFX = {
  onPointerEnter: () => canHover() && getSFX().play("hover"),
  onFocus: () => getSFX().play("hover"),
};

/**
 * A boolean editor shaped like one mixing desk channel. The meter has a bar
 * per entry and lights one for each entry where the field is true. Solo
 * commits "is", mute commits "is not"; pressing a lit key clears the filter.
 */
export default function ChannelEditor({
  label,
  value,
  negate,
  fieldValues = [],
  onCommit,
  onClear,
}: Props) {
  const total = fieldValues.length;
  const count = fieldValues.filter((fieldValue) => fieldValue ?? false).length;

  // `featured:false` reads like a mute, `-featured:false` like a solo.
  const shown = value === undefined ? undefined : value !== negate;
  const state = shown === undefined ? undefined : shown ? "solo" : "mute";

  function press(mode: "solo" | "mute") {
    const lit = state === mode;
    getSFX().play(lit ? "toggle-off" : "toggle-on");
    if (lit) onClear();
    else onCommit(true, mode === "mute");
  }

  return (
    <div role="group" aria-label={label} data-channel data-state={state}>
      <ol aria-hidden="true">
        {fieldValues.map((_, i) => (
          <li key={i} className={i < count ? "active" : undefined} />
        ))}
      </ol>
      <span>{label}</span>
      <output aria-label={`${count} of ${total} entries`}>{count}</output>
      <div>
        <button
          type="button"
          data-ui="key"
          aria-pressed={state === "solo"}
          aria-label={`Solo ${label.toLowerCase()}`}
          onClick={() => press("solo")}
          {...hoverSFX}
        >
          S
        </button>
        <button
          type="button"
          data-ui="key"
          data-mode="mute"
          aria-pressed={state === "mute"}
          aria-label={`Mute ${label.toLowerCase()}`}
          onClick={() => press("mute")}
          {...hoverSFX}
        >
          M
        </button>
      </div>
    </div>
  );
}
