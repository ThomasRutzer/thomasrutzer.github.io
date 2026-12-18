type Cleanup = void | (() => void);

/**
 * Runs `init` on the initial load and after every ClientRouter navigation
 * (`astro:page-load`). Bundled Astro scripts execute only once, so anything
 * that touches the page's DOM must go through this helper.
 *
 * Return a function from `init` to tear down timelines, observers, timers and
 * global listeners; it runs on `astro:before-swap`, before the DOM is replaced.
 */
export function onPageLoad(init: () => Cleanup): void {
  let cleanup: Cleanup;

  document.addEventListener("astro:page-load", () => {
    cleanup?.();
    cleanup = init();
  });

  document.addEventListener("astro:before-swap", () => {
    cleanup?.();
    cleanup = undefined;
  });
}
