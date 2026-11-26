import { getSFX, hoverFocusSFX } from "@lib/sfx";
import { gsap } from "gsap";
import { Flip } from "gsap/Flip";
import { useLayoutEffect, useMemo, useRef, type ReactNode } from "react";
import FilterForm from "./FilterForm";
import { matchesFilters, withFilter } from "./filters/engine";
import { catalogFilters } from "./filters/fields";
import { useCatalogUrl } from "./url-state";
import { useCatalogResults, type SearchableEntry } from "./use-catalog-results";
import Arrangement from "./views/Arrangement";
import Mixer from "./views/Mixer";
import Tracklist from "./views/Tracklist";
import type { Span } from "./views/timeline";
import "./Catalog.css";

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

/**
 * The catalog: all entries as a record, with a mixing desk and search, kept
 * in the URL. The tracks are rendered by Astro (Track.astro) and passed in
 * as named slots. One `<ol>` is a tracklist on narrow screens and an
 * arrangement on wide ones.
 *
 * Filtering never unmounts a track: it toggles `hidden` and, while
 * searching, reorders the keyed items. Each track keeps its DOM node, so
 * GSAP Flip can animate the change (leaving tracks fade and blur out,
 * staying ones glide to their new place, arriving ones fade and blur in)
 * and the morph to the detail page keeps working.
 */
export default function Catalog({ entries, silence, ...slots }: Props) {
  const { text, filters, errors, commit, reset } =
    useCatalogUrl(catalogFilters);
  const results = useCatalogResults(entries, text, filters, catalogFilters);
  const textMatches = useCatalogResults(entries, text, [], catalogFilters);

  // The first render shows all entries (as the server did); the URL filters
  // apply right after hydration, under the same animation.
  const visible = useMemo(
    () => new Set(results.map((entry) => entry.id)),
    [results],
  );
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

  /** A field's values across all entries, for the drawer's counts. */
  const fieldValues = (field: string) =>
    entries.map((entry) => entry.data[field]);

  /**
   * A field's values across the entries the search and the other fields'
   * filters leave: the desk's levels, as on a mixer where soloing one
   * channel drops the others.
   */
  const levels = (field: string) => {
    const others = filters.filter((filter) => filter.field !== field);
    return textMatches
      .filter((entry) => matchesFilters(entry.data, others, catalogFilters))
      .map((entry) => entry.data[field]);
  };

  const onFilter = (field: string, filter: Parameters<typeof withFilter>[2]) =>
    commit(text, withFilter(filters, field, filter));

  const count = `${results.length} of ${entries.length} ${entries.length === 1 ? "entry" : "entries"}`;

  return (
    <div data-catalog>
      <FilterForm
        configuration={catalogFilters}
        text={text}
        filters={filters}
        urlErrors={errors}
        fieldValues={fieldValues}
        status={count}
        onCommit={commit}
        onReset={reset}
      />

      <Mixer
        configuration={catalogFilters}
        filters={filters}
        fieldValues={levels}
        onFilter={onFilter}
      />

      <section aria-label="Entries" data-record>
        <Arrangement entries={entries} visible={visible} />

        <Tracklist
          ref={listRef}
          visible={visible}
          entries={ordered.map((entry) => ({
            id: entry.id,
            href: entry.href,
            track: slots[entry.slot] as ReactNode,
          }))}
        />

        {results.length === 0 && (
          <div data-silence>
            {silence as ReactNode}
            <p>Silence.</p>
            <p>
              Nothing plays with these settings. Unmute a channel or{" "}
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
    </div>
  );
}
