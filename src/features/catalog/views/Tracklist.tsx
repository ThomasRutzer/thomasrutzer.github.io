import { getSFX, hoverFocusSFX } from "@lib/sfx";
import type { ReactNode } from "react";
import "./Tracklist.css";

export type TrackEntry = {
  id: string;
  href: string;
  title: string;
  /** The entry's pre-rendered track (Track.astro), from an Astro slot. */
  track: ReactNode;
};

type Props = {
  /** All entries, in catalog order. */
  entries: readonly TrackEntry[];
  /** Ids of the tracks that match the filters; the rest are muted. */
  playing: ReadonlySet<string>;
};

/**
 * The record's semantic base: one `<ol>` of tracks, each with a "More +"
 * link to its detail page.
 *
 * Filtering never removes a track: those that don't match are muted, like a
 * channel on a desk. They stay readable and their links stay reachable.
 */
export default function Tracklist({ entries, playing }: Props) {
  return (
    <ol data-tracklist>
      {entries.map((entry) => (
        <li
          key={entry.id}
          data-case-id={entry.id}
          data-muted={!playing.has(entry.id) || undefined}
        >
          {entry.track}
          <a
            href={entry.href}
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
