import { CATALOG_BASE } from "@lib/routes";
import type {
  TransitionBeforePreparationEvent,
  TransitionBeforeSwapEvent,
} from "astro:transitions/client";

/**
 * Shared-element morph between an Entry in the catalog and the same Entry as
 * the header of its Detail page.
 *
 * The Detail page header carries `case-entry`, `case-title`, `case-years` and
 * `case-duration` statically (see Entry.astro styles). View-transition names
 * must be unique, so catalog Entries only get them while transitioning, via
 * `data-transitioning` on the Entry's `[data-entry]`; the surrounding row
 * picks its name up through `:has()`. The Entry sits in an Astro slot, which
 * React treats as static HTML, so this never causes a hydration mismatch.
 *
 * Registered once at module level: listeners live on `document`, which
 * survives ClientRouter swaps.
 */

const ATTR = "data-transitioning";

const catalogEntry = (root: ParentNode, slug: string) =>
  root.querySelector<HTMLElement>(
    `[data-case-id="${CSS.escape(slug)}"] [data-entry]`,
  );

/** `/catalog/lost-and-found/` → `lost-and-found`; anything else → null. */
const slugFrom = (url: URL) => {
  const match = url.pathname.match(new RegExp(`^${CATALOG_BASE}/([^/]+)/?$`));
  return match ? decodeURIComponent(match[1]) : null;
};

const isCatalog = (url: URL) =>
  url.pathname.replace(/\/$/, "") === CATALOG_BASE;

// Forward (catalog → detail, by click or browser history): flag the target's
// Entry before the old page is snapshotted. Clear any leftover flag from an
// interrupted navigation first, or two elements would share a name and the
// browser would skip the transition.
document.addEventListener("astro:before-preparation", (event) => {
  const { from, to } = event as TransitionBeforePreparationEvent;

  document
    .querySelectorAll(`[${ATTR}]`)
    .forEach((el) => el.removeAttribute(ATTR));

  const slug = slugFrom(to);
  if (!slug || !isCatalog(from)) return;

  catalogEntry(document, slug)?.setAttribute(ATTR, "");
});

// Back (detail → catalog, by link or browser history): flag the matching Entry
// in the incoming document before it is swapped in and snapshotted, then
// clear it once the transition is done so the next click starts clean.
document.addEventListener("astro:before-swap", (event) => {
  const { from, to, newDocument, viewTransition } =
    event as TransitionBeforeSwapEvent;

  const slug = slugFrom(from);
  if (!slug || !isCatalog(to)) return;

  const entry = catalogEntry(newDocument, slug);
  if (!entry) return;

  entry.setAttribute(ATTR, "");
  viewTransition.finished.finally(() => entry.removeAttribute(ATTR));
});
