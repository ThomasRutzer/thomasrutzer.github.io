import { getSFX, hoverFocusSFX } from "@lib/sfx";
import type { ReactNode, Ref } from "react";
import "./Tracklist.css";

export type TrackEntry = {
  id: string;
  href: string;
  /** The entry's pre-rendered track (Track.astro), from an Astro slot. */
  track: ReactNode;
};

type Props = {
  /** All entries, visible ones first, in display order. */
  entries: readonly TrackEntry[];
  visible: ReadonlySet<string>;
  ref?: Ref<HTMLOListElement>;
};

/**
 * The record's semantic base: one `<ol>` of tracks. It is a tracklist on
 * narrow screens and the arrangement's lanes on wide ones; only CSS differs.
 *
 * Filtering never unmounts a track: it toggles `hidden` and order, so each
 * keeps its DOM node for GSAP Flip and the morph to the detail page.
 */
export default function Tracklist({ entries, visible, ref }: Props) {
  return (
    <ol ref={ref} data-tracklist>
      {entries.map((entry) => (
        <li key={entry.id} hidden={!visible.has(entry.id)}>
          <a
            href={entry.href}
            data-case-id={entry.id}
            onClick={() => getSFX().play("open")}
            {...hoverFocusSFX}
          >
            {entry.track}
          </a>
        </li>
      ))}
    </ol>
  );
}
