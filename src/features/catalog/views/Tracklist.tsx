import { getSFX, hoverFocusSFX } from "@lib/sfx";
import type { ReactNode, Ref } from "react";
import "./Tracklist.css";

export type TrackEntry = {
  id: string;
  href: string;
  title: string;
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
 * The record's semantic base: one `<ol>` of tracks, each with a "More +"
 * link to its detail page.
 *
 * Filtering never unmounts a track: it toggles `hidden` and order, so each
 * keeps its DOM node for GSAP Flip and the morph to the detail page.
 */
export default function Tracklist({ entries, visible, ref }: Props) {
  return (
    <ol ref={ref} data-tracklist>
      {entries.map((entry) => (
        <li
          key={entry.id}
          data-case-id={entry.id}
          hidden={!visible.has(entry.id)}
        >
          {entry.track}
          <a
            href={entry.href}
            data-variant="ghost"
            aria-label={`More about ${entry.title}`}
            onClick={() => getSFX().play("open")}
            {...hoverFocusSFX}
          >
            More +
          </a>
        </li>
      ))}
    </ol>
  );
}
