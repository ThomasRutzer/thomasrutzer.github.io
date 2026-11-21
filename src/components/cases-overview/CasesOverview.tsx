import { getSFX } from "@lib/sfx";
import type { ReactNode } from "react";
import "./CasesOverview.css";

export interface CaseSummary {
  id: string;
  href: string;
  /** Name of the Astro slot holding this case's pre-rendered card. */
  slot: string;
}

interface Props {
  cases: CaseSummary[];
  /** Named slots from Astro arrive as props, keyed by `CaseSummary.slot`. */
  [slot: string]: unknown;
}

const canHover = () => window.matchMedia("(hover: hover)").matches;

/**
 * Overview of all cases. The card markup is rendered by Astro (CaseHeader)
 * and passed in as named slots, so this component only owns the list, the
 * links and — later — filtering and search.
 */
export default function CasesOverview({ cases, ...slots }: Props) {
  return (
    <ul data-cases-overview>
      {cases.map((c) => (
        <li key={c.id}>
          <a
            href={c.href}
            data-case-id={c.id}
            onPointerEnter={() => canHover() && getSFX().play("hover")}
            onFocus={() => getSFX().play("hover")}
            onClick={() => getSFX().play("open")}
          >
            {slots[c.slot] as ReactNode}
          </a>
        </li>
      ))}
    </ul>
  );
}
