import { getSFX, hoverFocusSFX } from "@lib/sfx";
import { gsap } from "gsap";
import { Flip } from "gsap/Flip";
import { useLayoutEffect, useRef, type ReactNode } from "react";
import FilterForm from "./FilterForm";
import { catalogFilters } from "./filters/fields";
import { useCatalogUrl } from "./url-state";
import { useCatalogResults, type SearchableEntry } from "./use-catalog-results";
import "./Catalog.css";

gsap.registerPlugin(Flip);

export interface CatalogEntry extends SearchableEntry {
  href: string;
  /** Name of the Astro slot holding this entry's pre-rendered card. */
  slot: string;
}

interface Props {
  entries: CatalogEntry[];
  /** Named slots from Astro arrive as props, keyed by `CatalogEntry.slot`. */
  [slot: string]: unknown;
}

const BLUR_OUT = { opacity: 0, filter: "blur(6px)" };
const BLUR_IN = { opacity: 1, filter: "blur(0px)" };

/**
 * The catalog: all entries, with search and filters kept in the URL. The card
 * markup is rendered by Astro (CaseHeader) and passed in as named slots.
 *
 * Filtering never unmounts a card: it toggles `hidden` and, while searching,
 * reorders the keyed items. Each card keeps its DOM node, so GSAP Flip can
 * animate the change (leaving cards fade and blur out, staying cards glide to
 * their new place, arriving cards fade and blur in) and the morph to the
 * detail page keeps working.
 */
export default function Catalog({ entries, ...slots }: Props) {
  const { text, filters, errors, commit, reset } =
    useCatalogUrl(catalogFilters);
  const results = useCatalogResults(entries, text, filters, catalogFilters);

  // The first render shows all entries (as the server did); the URL filters
  // apply right after hydration, under the same animation.
  const visible = new Set(results.map((entry) => entry.id));
  const ordered = [
    ...results,
    ...entries.filter((entry) => !visible.has(entry.id)),
  ];
  const resultKey = results.map((entry) => entry.id).join(" ");

  const listRef = useRef<HTMLUListElement>(null);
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
          // No transform may stay behind: the case morph snapshots the card.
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

  const fieldValues = (field: string) =>
    entries.map((entry) => entry.data[field]);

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

      <ul ref={listRef}>
        {ordered.map((entry) => (
          <li key={entry.id} hidden={!visible.has(entry.id)}>
            <a
              href={entry.href}
              data-case-id={entry.id}
              onClick={() => getSFX().play("open")}
              {...hoverFocusSFX}
            >
              {slots[entry.slot] as ReactNode}
            </a>
          </li>
        ))}
      </ul>

      {results.length === 0 && (
        <p>
          Nothing matches. Change the filters or{" "}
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
      )}
    </div>
  );
}
