import { CASES_BASE } from "@features/cases/cases";
import { CATALOG_BASE } from "@lib/routes";
import type {
  TransitionBeforePreparationEvent,
  TransitionBeforeSwapEvent,
} from "astro:transitions/client";

/**
 * Shared-element morph between a catalog card and the case detail hero.
 *
 * The detail hero carries `case-panel`, `case-title` and `case-duration`
 * statically (CaseHeader `.hero`). View-transition names must be unique, so
 * catalog cards only get them while transitioning, via `data-transitioning`
 * on the card's `[data-track]` (see Track.astro styles). The track sits in an
 * Astro slot, which React treats as static HTML, so this never causes a
 * hydration mismatch.
 *
 * Registered once at module level: listeners live on `document`, which
 * survives ClientRouter swaps.
 */

const ATTR = "data-transitioning";

const cardTrack = (root: ParentNode, slug: string) =>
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
// card before the old page is snapshotted. Clear any leftover flag from an
// interrupted navigation first, or two elements would share a name and the
// browser would skip the transition.
document.addEventListener("astro:before-preparation", (event) => {
  const { from, to } = event as TransitionBeforePreparationEvent;

  document
    .querySelectorAll(`[${ATTR}]`)
    .forEach((el) => el.removeAttribute(ATTR));

  const slug = slugFrom(to);
  if (!slug || !isCatalog(from)) return;

  cardTrack(document, slug)?.setAttribute(ATTR, "");
});

// Back (detail → catalog, by link or browser history): flag the matching card
// in the incoming document before it is swapped in and snapshotted, then
// clear it once the transition is done so the next click starts clean.
document.addEventListener("astro:before-swap", (event) => {
  const { from, to, newDocument, viewTransition } =
    event as TransitionBeforeSwapEvent;

  const slug = slugFrom(from);
  if (!slug || !isCatalog(to)) return;

  const track = cardTrack(newDocument, slug);
  if (!track) return;

  track.setAttribute(ATTR, "");
  viewTransition.finished.finally(() => track.removeAttribute(ATTR));
});
