import { Slider } from "@base-ui/react/slider";
import { haptics } from "@lib/haptics";
import { hoverFocusSFX as hoverSFX } from "@lib/sfx";
import { useEffect, useState, type KeyboardEvent } from "react";
import type { FilterEditorProps } from "../model";
import "./FaderEditor.css";

type Props = FilterEditorProps<string, string> & {
  label: string;
  options: readonly string[];
};

type State = "solo" | "mute" | undefined;

const entries = (count: number) =>
  `${count} ${count === 1 ? "entry" : "entries"}`;

/**
 * An enum editor shaped like a mixing desk channel strip. The cap selects a
 * value; solo commits "is", mute commits "is not". One filter per field, so
 * solo and mute are exclusive per strip.
 */
export default function FaderEditor({
  label,
  options,
  value,
  negate,
  fieldValues,
  onCommit,
  onClear,
}: Props) {
  const [index, setIndex] = useState(() =>
    Math.max(0, value === undefined ? 0 : options.indexOf(value)),
  );

  // A filter set from outside (URL, typed syntax, back / forward) moves the cap.
  useEffect(() => {
    if (value !== undefined && options.includes(value))
      setIndex(options.indexOf(value));
  }, [value, options]);
  const selected = options[index];
  const max = options.length - 1;

  const count = (option: string) =>
    fieldValues?.filter((fieldValue) => fieldValue === option).length;

  const stateOf = (option: string): State =>
    option !== value ? undefined : negate ? "mute" : "solo";

  // Solo in place: while a value is soloed, every other mark dims.
  const soloed = value !== undefined && !negate;

  function press(nextNegate: boolean) {
    const lit = selected === value && negate === nextNegate;
    haptics(lit ? "toggle-off" : "toggle-on");
    if (lit) onClear();
    else onCommit(selected, nextNegate);
  }

  function handleCapKey(event: KeyboardEvent) {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const key = event.key.toLowerCase();
    if (key !== "s" && key !== "m") return;
    event.preventDefault();
    event.stopPropagation();
    press(key === "m");
  }

  const valueText = (option: string) => {
    const state = stateOf(option);
    const parts = [option];
    const n = count(option);
    if (n !== undefined) parts.push(entries(n));
    if (state) parts.push(state === "solo" ? "soloed" : "muted");
    return parts.join(", ");
  };

  return (
    <fieldset data-fader>
      <legend>{label}</legend>

      <div data-fader-strip>
        <Slider.Root
          orientation="vertical"
          min={0}
          max={max}
          step={1}
          largeStep={Math.max(1, Math.ceil(options.length / 2))}
          // The first value sits on top, but a vertical slider counts upwards.
          value={max - index}
          onValueChange={(next) => {
            const nextIndex = max - (next as number);
            if (nextIndex === index) return;
            setIndex(nextIndex);
            haptics("snap");
          }}
          data-ui="slider"
        >
          <Slider.Control data-fader-control>
            <Slider.Track data-ui="slider-track">
              <Slider.Thumb
                data-ui="slider-thumb"
                getAriaLabel={() =>
                  `${label} fader. Press S to solo, M to mute.`
                }
                getAriaValueText={(_formatted, sliderValue) =>
                  valueText(options[max - sliderValue])
                }
                onKeyDown={handleCapKey}
                {...hoverSFX}
              />
            </Slider.Track>
          </Slider.Control>
        </Slider.Root>

        <ol>
          {options.map((option) => {
            const state = stateOf(option);
            const n = count(option);
            return (
              <li
                key={option}
                data-value={option}
                data-state={state}
                className={
                  (soloed && state !== "solo") || state === "mute"
                    ? "dim"
                    : undefined
                }
                aria-current={option === selected ? "true" : undefined}
              >
                <span>{option}</span>
                {n !== undefined && (
                  <>
                    <output>{n}</output>
                    {/* The count as a level: one segment per entry. */}
                    <span data-level aria-hidden="true">
                      {fieldValues?.map((_, i) => (
                        <i key={i} className={i < n ? "active" : undefined} />
                      ))}
                    </span>
                  </>
                )}
              </li>
            );
          })}
        </ol>
      </div>

      <div data-fader-keys>
        <button
          type="button"
          data-ui="key"
          data-mode="solo"
          aria-pressed={selected === value && !negate}
          aria-label={`Solo ${selected}`}
          onClick={() => press(false)}
          {...hoverSFX}
        >
          S
        </button>
        <button
          type="button"
          data-ui="key"
          data-mode="mute"
          aria-pressed={selected === value && negate}
          aria-label={`Mute ${selected}`}
          onClick={() => press(true)}
          {...hoverSFX}
        >
          M
        </button>
      </div>
    </fieldset>
  );
}
