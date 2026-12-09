# Plan: catalog and case detail pages with view transitions

## Status

| Phase                                                 | State | Commit    |
| ----------------------------------------------------- | ----- | --------- |
| 1. Foundation (React, ClientRouter, script lifecycle) | Done  | `521043c` |
| 2. Shared building blocks                             | Done  | `1777328` |
| 3. Detail page `/cases/[slug]`                        | Done  | `6f729c6` |
| 4. Catalog page `/catalog`                            | Done  | `15564c1` |
| 5. Transitions                                        | Next  |           |
| 6. Verification                                       | Open  |           |
| 7. React prototype (filters, search)                  | Later |           |
| Styling pass                                          | Later |           |

## Decisions

- `/catalog` is the catalog (glossary: [GLOSSARY.md](../GLOSSARY.md)), with a React island. `/cases` redirects there. Filters and search come later from the existing React prototype.
- `/catalog/[slug]` is the detail page, pure Astro. `/cases/[slug]` redirects there.
- Shared morph elements: panel (`case-panel`), title (`case-title`), duration (`case-duration`). The detail page fades in everything else.
- No icon in the shared structure. The `icon` field stays in the schema for the start page.
- **Duration is the existing `CaseDuration` year bar** ("2022 ▮▮▮▮ 2025"), not a text date. Ongoing cases leave the end value empty.
- **Cards are rendered by Astro, not mirrored in React.** `CaseHeader` is passed into the island as named slots (`case0`, `case1`, …). React owns only the list and the links, which is where filtering and search will act. One source for card markup and styles.
- Hooks are attributes and tag selectors only. No classes for structure and no inline styles.

| Element  | Catalog card             | Detail page              | Transition name |
| -------- | ------------------------ | ------------------------ | --------------- |
| Panel    | `CaseHeader` `level={2}` | `CaseHeader` `level={1}` | `case-panel`    |
| Title    | `h2`                     | `h1`                     | `case-title`    |
| Duration | `[data-case-duration]`   | `[data-case-duration]`   | `case-duration` |

Detail-only (fade in): by, status, tags, brief, business case, team, key figures, tech. They live in separate panels below the hero, so they aren't scaled with the morph snapshot.

## Phase 1: Foundation (done)

- Added `@astrojs/react`, `react`, `react-dom` and types. `react()` in `astro.config.mjs`, JSX settings in `tsconfig.json`.
- `<ClientRouter />` in `BaseLayout.astro`.
- `src/lib/page.ts` → `onPageLoad(init)`: runs on `astro:page-load`, and the returned cleanup runs on `astro:before-swap`. Every script that touches the DOM goes through it.
- Wrapped: `CaseBy`, `CaseIcon`, `CaseTabs`, `ClipboardButton`, `Footer`, `Hero`, `Signal`, `SoundToggle`, `Waveform`, `imprint`, favicon pulse. GSAP timelines, observers and timers are torn down on swap.
- `PatchCable` needed no change (custom element with `disconnectedCallback`).
- `SoundToggle` needed no `transition:persist`: it re-reads its state from storage on each page. Revisit if it moves into a shared header.
- React is only shipped to pages that render a `client:*` React component.

## Phase 2: Shared building blocks (done)

- `src/features/cases/CaseHeader.astro`: `header > Panel > h1|h2 + [data-case-duration] > CaseDuration`. Props: `title`, `startDate`, `endDate`, `level`.
- `level={1}` adds the `hero` modifier, which sets the three view-transition names statically.
- `src/features/cases/cases.ts`: `caseUrl(id)` (under `CATALOG_BASE`). The collection `id` (file name) is the slug.

## Phase 3: Detail page (done)

- `src/pages/cases/[slug].astro` with `getStaticPaths()`, per-case title and description.
- Back link, hero, meta row (`CaseBy`, `CaseStatus`, `CaseTags`), then panels: Brief, Business case, Team, Key figures, Tech. Each only if the case has the data.

## Phase 4: Catalog page (done)

- `src/pages/catalog/index.astro`: cases sorted newest first, `<Catalog client:load>` with one `CaseHeader` per case as a named slot.
- `src/features/catalog/Catalog.tsx` + `Catalog.css`: `ul[data-catalog] > li > a[data-case-id]`. Hover/focus/click SFX via React handlers.
- The column gap clears the panel's negative inline margin (`--card-bleed`).
- `src/components/NavLink.astro`: back/forward links with SFX. Used on the catalog, the detail page, and the home Cases section ("Catalog ⟶").

## Phase 5: The transitions (next)

1. **Forward (catalog → detail).** On click, the card's `a` gets `data-transitioning`, which applies the three names through CSS. The detail page's static names then match.

   ```css
   [data-transitioning] {
     view-transition-name: case-panel;
     & h2 {
       view-transition-name: case-title;
     }
     & [data-case-duration] {
       view-transition-name: case-duration;
     }
   }
   ```

2. **Back (detail → catalog).** On `astro:before-preparation`, remember the slug. On `astro:after-swap`, flag the matching card (`a[data-case-id="…"]`). If the page isn't the catalog or the card isn't found, do nothing.
3. **Choreography:**
   - `::view-transition-group(case-*)` for the morph with an eased curve.
   - The page root does fade and blur, as `CLAUDE.md` asks for content switches.
   - The detail-only content fades and blurs in a little after the morph.
4. **Text-morph quality.** Tune the title for the `h2` → `h1` jump (both currently `--font-step-3`), and fall back to fade and blur if scaling looks distorted.
5. **Reduced motion.** Everything lives inside `prefers-reduced-motion: no-preference`; with reduced motion we get an instant swap or a plain fade.
6. **Browser support.** Without view transitions, navigation falls back to a normal page load.

## Phase 6: Verification

- `npm run check-ts` and `npm run build`.
- Built HTML: cards are server-rendered inside the links on `/catalog` (needed for the snapshot), and only `/catalog` references the React runtime.
- Manual checks in a real browser via the dev server:
  - Keyboard-only: tab to a card, Enter, back with the link.
  - Browser back and forward buttons.
  - Direct load of `/cases/[slug]`, and a 404 for an unknown slug.
  - Sound and hover behavior after several navigations, to look for double-binding.
  - A reduced-motion pass.

## Phase 7: Later (React prototype)

- Replace the placeholder list in `Catalog.tsx` with the prototype, with filters and search.
- If the prototype renders its own cards, it either keeps using the Astro slots or has to mirror `CaseHeader` and its transition hooks.
- Things to watch: filtering must not remove the clicked card before the snapshot, and filter state should survive the back navigation (URL params or `sessionStorage`).

## Open items

- Styling pass:
  - `CaseStatus` stacks vertically outside `CaseTabs`, because its row layout depends on the `tablist` container.
  - `CaseTags` pills have no styles, and the component uses BEM classes.
  - The detail page is a single column of panels as a starting layout.
- `Progress.astro` and `Waveform.astro` use inline `style` attributes, which `CLAUDE.md` forbids.
- `imprint.astro` has an unused `Footer` import.
