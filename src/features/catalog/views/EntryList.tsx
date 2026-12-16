import { haptics } from "@lib/haptics";
import { hoverFocusSFX } from "@lib/sfx";
import type { ReactNode } from "react";
import "./EntryList.css";

export type EntryListItem = {
  id: string;
  href: string;
  title: string;
  /** The pre-rendered Entry (Entry.astro), from an Astro slot. */
  entry: ReactNode;
};

type Props = {
  /** All entries, in catalog order. */
  items: readonly EntryListItem[];
  /** Ids of the entries that match the filters; the rest are muted. */
  playing: ReadonlySet<string>;
};

export default function EntryList({ items, playing }: Props) {
  return (
    <ol data-entry-list>
      {items.map((item) => (
        <li
          key={item.id}
          data-entry-row
          data-case-id={item.id}
          data-muted={!playing.has(item.id) || undefined}
        >
          {item.entry}
          <a
            href={item.href}
            aria-label={`More about ${item.title}`}
            onClick={() => haptics("open")}
            {...hoverFocusSFX}
          >
            More +
          </a>
        </li>
      ))}
    </ol>
  );
}
