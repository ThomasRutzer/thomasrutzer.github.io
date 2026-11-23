# Plan: Catalog filters and URL-driven state

Brings the filter form and URL-driven state from the React prototype (`example/Filter`) into the catalog, and gives the list a music theme. The earlier catalog and case detail work is in [catalog-plan.md](catalog-plan.md). Terms are defined in [glossary.md](glossary.md).

## Status

| Phase                              | State       | Commit    |
| ---------------------------------- | ----------- | --------- |
| 0. Rename to catalog, glossary     | Done        | `23c308b` |
| 0. Feature-driven folders          | Done        | `1a237bf` |
| 0. Exclude `example/` from tsc     | Done        | `69ae7c4` |
| 1. Primitives (`site.css`)         | In progress |           |
| 2. Filter logic                    | Open        |           |
| 3. Filter UI                       | Open        |           |
| 4. Music-themed list               | Open        |           |
| 5. Manual checks                   | Open        |           |

`@base-ui/react@1.9.0` is installed but not committed yet. It goes into the Phase 1 commit.

## Decisions

- The catalog stays a React island forever. Editors are defined together with their filter type, as in the prototype.
- Entries are cases now and posts later. They share one shape with `kind: "case" | "post"`.
- Kept from the prototype: `@tanstack/react-hotkeys`, the base-ui `Drawer` and `Slider`, and the typed query syntax (`status:deployed`, `-type:architecture`) as an easter egg.
- Dropped: nuqs, the base-ui `Toggle`, and msw.
- Tests are deferred.
- `example/` is deleted after the port.
- The music concept sketch is at [example/catalog-sketch.html](../example/catalog-sketch.html).

## Target structure

```
src/features/catalog/
  Catalog.tsx, Catalog.css     island (exists)
  FilterForm.tsx               search form + chips
  FilterDrawer.tsx             base-ui Drawer: pick field → editor
  FilterChip.tsx
  filters/
    model.ts                   defineFilters, defineFilterType (incl. Editor)
    engine.ts                  parse / match / serialize
    filter-types.ts            enumFilter, stringChoiceFilter, yearRangeFilter
    fields.ts                  catalogFilters
    entry.ts                   CatalogEntry schema + toCatalogEntry()
    editors/                   ChoiceEditor.tsx, YearRangeEditor.tsx
  url-state.ts                 useCatalogUrl
  hotkeys.ts                   catalog hotkey map
  views/                       Tracklist.tsx, Arrangement.tsx (phase 4)
```

## Phase 1: Primitives (`site.css`)

- Layer order: `@layer reset, primitives;`. Primitives use `:where()`, so Astro scoped styles always win.
- **Bare element selectors**, only for elements the site doesn't use yet:
  - `input[type="search"]`, `input[type="text"]`
  - `input[type="checkbox"][role="switch"]`
  - `select`
  - `fieldset`, `legend`, `output`, `kbd`
- **Opt-in through `data-ui="…"`.** A bare selector would leak into existing components: `SoundToggle` uses `aria-pressed` and `Waveform` uses `popover`.
  - `data-ui="key"`: a pressable key whose states come from `aria-pressed`
  - `data-ui="popover"`
  - Drawer parts: `drawer-backdrop`, `drawer-viewport`, `drawer-popup`, `drawer-handle`
  - Slider parts: `slider`, `slider-track`, `slider-indicator`, `slider-thumb`
- **Control tokens** on `:root`: `--control-bg`, `--control-border`, `--control-fg`, `--control-fg-dim`, `--control-accent`. `[data-type="architecture"]` sets the accent to purple, `[data-type="engineering"]` to yellow.
- **Hover and focus** look the same: a 1px accent outline, as on the catalog cards. Sound is wired per component, not in CSS.
- **Primitives file:** `src/styles/primitives.css`, imported in `site.css` as `layer(primitives)`.
- **Sandbox:** `src/pages/sandbox/[name].astro`, whose `getStaticPaths` returns paths only in dev, so production never builds it. It shows only the plain HTML primitives. The Drawer and Slider styles get no demo and are checked in Phase 3.
- **Commit:** the base-ui install, the primitives and the sandbox go into one commit.

## Phase 2: Filter logic (`features/catalog/filters/`)

- Port `model.ts`, `engine.ts` and `filter-types.ts` from the prototype, using `astro/zod`.
- **Editors** (`editors/`):
  - `ChoiceEditor` shows a count next to each value.
  - `YearRangeEditor` uses the base-ui Slider with a histogram.
- **Year range:** an entry matches when its start–end span overlaps the selected range. An entry without an end date runs until the current year.
- **`entry.ts`:** `toCatalogEntry()` maps a collection item to these fields:
  - `kind`, `id`, `href`, `slot`, `title`
  - `status`, `types`, `tags`, `by`
  - `startYear`, `endYear`, `search` (title, description and tech)
- **`fields.ts`:** filters for `kind`, `status`, `type`, `tag`, `year` and `by`. `q` is reserved for free text.
- **`url-state.ts`:** reads and writes `URLSearchParams` with `history.replaceState`, and listens to `popstate` and `astro:after-swap`. The format is `?status=deployed&type=-architecture`.
- Pages outside the catalog that build `/catalog?…` links (e.g. tag links on case pages) call `serialize` in Astro frontmatter, never in a client `<script>`.

## Phase 3: Filter UI

- **`FilterForm.tsx`:** a `<form role="search" method="get" action="/catalog">` with chips, a search field (which also accepts the typed syntax), a reset button and an "add filter" button.
- **`FilterDrawer.tsx`:** a base-ui Drawer, as in the prototype.
  - Step 1 picks a field, as include or exclude.
  - Step 2 shows the field's editor.
  - Each field's hotkey opens the drawer directly on that field.
- **`FilterChip.tsx`:** an "is / is not" switch and a remove button.
- **`hotkeys.ts`:**
  - `/` focuses the search field.
  - `F` opens the drawer.
  - Each field has its own key.
  - Hints are shown with `<kbd>`.
- **`Catalog.tsx`:**
  - Filtering toggles `hidden` and order on the slot cards, so the morph to the detail page keeps working.
  - A live region announces the count ("3 of 7 entries").
  - Every filter change fades and blurs the list.
- **Sound effects:**
  - `toggle-on` / `toggle-off` when a filter changes
  - `hover` on hover and focus
  - `open` / `close` for the drawer
  - `undo` on reset
- **Hydration:** the first paint shows all entries. The URL filter then applies under the fade and blur.

## Phase 4: Music-themed list (`views/`)

Depends on feedback on the sketch.

- **Mixer filters:**
  - Solo means _is_, Mute means _is not_.
  - Each value has a level meter for its count.
  - Architecture and engineering are two buses, purple and yellow.
- **Tracklist** (narrow screens, and the semantic base):
  - Rows like `TR-001 · Lost & Found · 3:07`: catalog number, title, and duration as years:months.
  - Side A is architecture, side B is engineering.
- **Arrangement** (wide screens):
  - Each entry is a clip on its own track lane along a time axis.
  - The year filter is the loop brace.
  - Running entries pulse at their right edge (`Signal`).
- **Empty state:** "Silence." over a flat `Waveform`.
- Both views render the same `<ol>`.
- Commits: the tracklist first, then the arrangement.

## Phase 5: Manual checks

- `npm run check-ts` and `npm run build`.
- Keyboard only: drawer, chips, editors, slider thumbs (arrow keys, Page Up/Down, Home/End, `aria-valuetext`), hotkeys.
- Browser back and forward keep the filters, and the card morph still works on a filtered list.
- No double-bound sound effects after several navigations.
- After a ClientRouter navigation, the drawer portal leaves no backdrop and no scroll lock behind.
- A pass with reduced motion.
- Without JS, the GET form submits and the full list shows.

## Open

- Feedback on the music concept sketch.
- After the port: delete `example/`.
