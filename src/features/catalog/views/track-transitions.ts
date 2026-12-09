import { CASES_BASE } from "@features/cases/cases";
import { CATALOG_BASE } from "@lib/routes";
import type {
  TransitionBeforePreparationEvent,
  TransitionBeforeSwapEvent,
} from "astro:transitions/client";

/**
 * Shared-element morph between a Track in the catalog and the same Track as
 * the header of its Detail page.
 *
 * The Detail page header carries `case-track`, `case-title`, `case-years` and
 * `case-duration` statically (see Track.astro styles). View-transition names
 * must be unique, so catalog Tracks only get them while transitioning, via
 * `data-transitioning` on the Track's `[data-track]`; the surrounding row
 * picks its name up through `:has()`. The Track sits in an Astro slot, which
 * React treats as static HTML, so this never causes a hydration mismatch.
 *
 * Registered once at module level: listeners live on `document`, which
 * survives ClientRouter swaps.
 */

const ATTR = "data-transitioning";

const catalogTrack = (root: ParentNode, slug: string) =>
  root.querySelector<HTMLElement>(
    `[data-case-id="${CSS.escape(slug)}"] [data-track]`,
  );

/** `/cases/lost-and-found/` → `lost-and-found`; anything else → null. */
const slugFrom = (url: URL) => {
  const match = url.pathname.match(new RegExp(`^${CASES_BASE}/([^/]+)/?$`));
  return match ? decodeURIComponent(match[1]) : null;
};

const isCatalog = (url: URL) =>
  url.pathname.replace(/\/$/, "") === CATALOG_BASE;

// Forward (catalog → detail, by click or browser history): flag the target's
// Track before the old page is snapshotted. Clear any leftover flag from an
// interrupted navigation first, or two elements would share a name and the
// browser would skip the transition.
document.addEventListener("astro:before-preparation", (event) => {
  const { from, to } = event as TransitionBeforePreparationEvent;

  document
    .querySelectorAll(`[${ATTR}]`)
    .forEach((el) => el.removeAttribute(ATTR));

  const slug = slugFrom(to);
  if (!slug || !isCatalog(from)) return;

  catalogTrack(document, slug)?.setAttribute(ATTR, "");
});

// Back (detail → catalog, by link or browser history): flag the matching Track
// in the incoming document before it is swapped in and snapshotted, then
// clear it once the transition is done so the next click starts clean.
document.addEventListener("astro:before-swap", (event) => {
  const { from, to, newDocument, viewTransition } =
    event as TransitionBeforeSwapEvent;

  const slug = slugFrom(from);
  if (!slug || !isCatalog(to)) return;

  const track = catalogTrack(newDocument, slug);
  if (!track) return;

  track.setAttribute(ATTR, "");
  viewTransition.finished.finally(() => track.removeAttribute(ATTR));
});
