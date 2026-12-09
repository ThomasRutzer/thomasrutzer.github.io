import { getSFX, hoverFocusSFX } from "@lib/sfx";
import { gsap } from "gsap";
import { Flip } from "gsap/Flip";
import { useLayoutEffect, useMemo, useRef, type ReactNode } from "react";
import { catalogFilters } from "./filters/fields";
import { useCatalogUrl } from "./url-state";
import { useCatalogResults, type SearchableEntry } from "./use-catalog-results";
import Tracklist from "./views/Tracklist";
import type { Span } from "./views/timeline";
import "./Tracks.css";

gsap.registerPlugin(Flip);

export interface CatalogEntry extends SearchableEntry {
  href: string;
  /** Name of the Astro slot holding this entry's pre-rendered track. */
  slot: string;
  /** The entry's time on the arrangement's axis. */
  span: Span;
}

interface Props {
  entries: CatalogEntry[];
  /**
   * Named slots from Astro arrive as props: one per entry, keyed by
   * `CatalogEntry.slot`, and `silence` for the empty state.
   */
  [slot: string]: unknown;
}

const BLUR_OUT = { opacity: 0, filter: "blur(6px)" };
const BLUR_IN = { opacity: 1, filter: "blur(0px)" };

export default function Tracks({ entries, silence, ...slots }: Props) {
  const { text, filters, reset } = useCatalogUrl();
  const results = useCatalogResults(entries, text, filters, catalogFilters);

  // The first render shows all entries (as the server did); the URL filters
  // apply right after hydration, under the same animation.
  const visible = useMemo(
    () => new Set(results.map((entry) => entry.id)),
    [results],
  );
  // Visible tracks first, in result order; hidden ones keep theirs.
  const ordered = [
    ...results,
    ...entries.filter((entry) => !visible.has(entry.id)),
  ];
  const resultKey = results.map((entry) => entry.id).join(" ");

  const listRef = useRef<HTMLOListElement>(null);
  const renderedKey = useRef(entries.map((entry) => entry.id).join(" "));
  const flipState = useRef<Flip.FlipState | null>(null);

  // Flip needs the layout from before React updates the DOM. A changed result
  // is only known while rendering, so record it here: reading the DOM during
  // render is safe, it still shows the previous commit.
  if (resultKey !== renderedKey.current && listRef.current) {
    const items = listRef.current.querySelectorAll(":scope > li");
    Flip.killFlipsOf(items, true);
    flipState.current = Flip.getState(items);
    renderedKey.current = resultKey;
  }

  useLayoutEffect(() => {
    const state = flipState.current;
    flipState.current = null;
    if (!state || !listRef.current) return;

    const ctx = gsap.context(() => {
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        Flip.from(state, {
          duration: 0.45,
          ease: "power2.inOut",
          absolute: true,
          // No transform may stay behind: the case morph snapshots the track.
          clearProps: "transform,opacity,filter",
          onEnter: (elements) =>
            gsap.fromTo(elements, BLUR_OUT, {
              ...BLUR_IN,
              duration: 0.36,
              delay: 0.12,
              clearProps: "opacity,filter",
            }),
          onLeave: (elements) =>
            gsap.to(elements, { ...BLUR_OUT, duration: 0.22 }),
        });
      });
    }, listRef);
    return () => ctx.revert();
  }, [resultKey]);

  return (
    <section aria-label="Entries" data-tracks>
      <Tracklist
        ref={listRef}
        visible={visible}
        entries={ordered.map((entry) => ({
          id: entry.id,
          href: entry.href,
          title: entry.title,
          track: slots[entry.slot] as ReactNode,
        }))}
      />

      {results.length === 0 && (
        <div data-silence>
          {silence as ReactNode}
          <p>Silence.</p>
          <p>
            Nothing plays with these settings. Change a filter or{" "}
            <button
              type="button"
              data-ui="key"
              onClick={() => {
                getSFX().play("undo");
                reset();
              }}
              {...hoverFocusSFX}
            >
              reset
            </button>
            .
          </p>
        </div>
      )}
    </section>
  );
}
