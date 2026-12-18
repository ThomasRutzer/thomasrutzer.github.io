import { useState, type CSSProperties } from "react";
import "./Count.css";

type Props = {
  value: number;
  pad?: number;
};

export default function Count({ value, pad = 1 }: Props) {
  const [change, setChange] = useState({ from: value, to: value });
  if (change.to !== value) setChange({ from: change.to, to: value });

  const prev = String(change.from).padStart(pad, "0");
  const next = String(change.to).padStart(pad, "0");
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
