import { getSFX } from "@lib/sfx";
import type { ReactNode } from "react";
import "./Catalog.css";

export interface CatalogEntry {
  id: string;
  href: string;
  /** Name of the Astro slot holding this entry's pre-rendered card. */
  slot: string;
}

interface Props {
  entries: CatalogEntry[];
  /** Named slots from Astro arrive as props, keyed by `CatalogEntry.slot`. */
  [slot: string]: unknown;
}

const canHover = () => window.matchMedia("(hover: hover)").matches;

/**
 * The catalog: a listing of all entries. The card markup is rendered by Astro
 * (CaseHeader) and passed in as named slots, so this component only owns the
 * list, the links and — later — filtering and search.
 */
export default function Catalog({ entries, ...slots }: Props) {
  return (
    <ul data-catalog>
      {entries.map((entry) => (
        <li key={entry.id}>
          <a
            href={entry.href}
            data-case-id={entry.id}
            onPointerEnter={() => canHover() && getSFX().play("hover")}
            onFocus={() => getSFX().play("hover")}
            onClick={() => getSFX().play("open")}
          >
            {slots[entry.slot] as ReactNode}
          </a>
        </li>
      ))}
    </ul>
  );
}
