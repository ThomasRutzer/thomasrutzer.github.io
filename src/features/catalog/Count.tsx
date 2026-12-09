import { useState, type CSSProperties } from "react";
import "./Count.css";

type Props = { value: number };

/**
 * A number whose changed digits cross-fade in place, shifting up when it
 * rises and down when it falls (transitions.dev "number subtle change").
 * Digits that did not change stay still.
 *
 * Screen readers get the plain number; the digits are for the eye only.
 */
export default function Count({ value }: Props) {
  // The value before the latest change. Updated only when `value` changes,
  // so an unrelated re-render does not cut a running animation short.
  const [change, setChange] = useState({ from: value, to: value });
  if (change.to !== value) setChange({ from: change.to, to: value });

  const prev = String(change.from);
  const next = String(change.to);
  const sameLength = prev.length === next.length;
  const style = {
    "--count-dir": change.to >= change.from ? 1 : -1,
  } as CSSProperties;

  return (
    <span data-count>
      <span data-count-label>{value}</span>
      <span aria-hidden="true" style={style}>
        {[...next].map((digit, i) =>
          sameLength && prev[i] === digit ? (
            <span key={`${next}-${i}`}>{digit}</span>
          ) : (
            // Keyed by the value, so each change remounts the slot and
            // restarts its animation.
            <span key={`${next}-${i}`} data-count-slot>
              {sameLength && <span data-count-old>{prev[i]}</span>}
              <span data-count-new>{digit}</span>
            </span>
          ),
        )}
      </span>
    </span>
  );
}
