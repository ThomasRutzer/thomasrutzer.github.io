import { useMemo } from "react";
import type { Span } from "./timeline";
import "./Arrangement.css";

type Props = {
  entries: readonly { id: string; span: Span }[];
  /** The entries that play: the loop brace spans them. */
  visible: ReadonlySet<string>;
};

const position = (value: number) => Number(value.toFixed(4));

/**
 * The arrangement's time axis, shown on wide screens above the tracklist's
 * lanes. Each entry's clip sits at its span; the positions go into a
 * generated stylesheet as `--start` / `--end` (0–1), since the site uses no
 * inline styles. The loop brace spans what currently plays.
 */
export default function Arrangement({ entries, visible }: Props) {
  const axis = useMemo(() => {
    const start = Math.min(...entries.map(({ span }) => span.start));
    const end = Math.max(...entries.map(({ span }) => span.end));
    // Whole years: from January of the first year to the end of the last.
    const first = Math.floor(start / 12);
    const last = Math.ceil(end / 12);
    return { first, last, start: first * 12, end: last * 12 };
  }, [entries]);

  const at = (month: number) =>
    position((month - axis.start) / (axis.end - axis.start));

  const years = Array.from(
    { length: axis.last - axis.first },
    (_, i) => axis.first + i,
  );

  const playing = entries.filter(({ id }) => visible.has(id));
  const loop = playing.length
    ? {
        start: Math.min(...playing.map(({ span }) => span.start)),
        end: Math.max(...playing.map(({ span }) => span.end)),
      }
    : undefined;

  const rules = [
    `[data-arrangement] ol { grid-template-columns: repeat(${years.length}, 1fr); }`,
    loop
      ? `[data-arrangement] [data-loop] { --start: ${at(loop.start)}; --end: ${at(loop.end)}; }`
      : `[data-arrangement] [data-loop] { visibility: hidden; }`,
    ...entries.map(
      ({ id, span }) =>
        `[data-catalog] a[data-case-id=${JSON.stringify(id)}] { --start: ${at(span.start)}; --end: ${at(span.end)}; }`,
    ),
  ].join("\n");

  return (
    <div data-arrangement aria-hidden="true">
      {/* Ids are file-name slugs, so the rules hold no markup. */}
      <style dangerouslySetInnerHTML={{ __html: rules }} />
      <div>
        <ol>
          {years.map((year) => (
            <li key={year}>{year}</li>
          ))}
        </ol>
        <div data-loop />
      </div>
    </div>
  );
}
