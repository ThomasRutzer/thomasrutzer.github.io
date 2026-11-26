# Plan: Catalog filters and URL-driven state

Brings the filter form and URL-driven state from the React prototype (`example/Filter`) into the catalog, and gives the list a music theme. The earlier catalog and case detail work is in [catalog-plan.md](catalog-plan.md). Terms are defined in [glossary.md](glossary.md).

## Status

| Phase                          | State       | Commit    |
| ------------------------------ | ----------- | --------- |
| 0. Rename to catalog, glossary | Done        | `23c308b` |
| 0. Feature-driven folders      | Done        | `1a237bf` |
| 0. Exclude `example/` from tsc | Done        | `69ae7c4` |
| 1. Primitives (`site.css`)     | Done        | `b67b91d` |
| 2. Filter logic and editors    | Done        | `f002760` |
| 3. Filter UI                   | In progress |           |
| 4. Music-themed list           | In progress |           |
| 5. Manual checks               | Open        |           |

## Decisions

- The catalog stays a React island forever. Editors are defined together with their filter type, as in the prototype.
- Entries are cases now and posts later. The case collection schema in `content.config.ts` is the catalog's schema: filters are configured from it, with no separate catalog entry schema.
- Editors are generic by data type: a boolean field gets the channel, an enum field gets the fader. A field's editor follows from its zod type in the schema, as `enumFilter` already does in the prototype.
- Kept from the prototype: `@tanstack/react-hotkeys`, the base-ui `Drawer` and `Slider`, fuzzy text search with `fuse.js`, GSAP, and the typed query syntax (`status:deployed`, `-type:architecture`) as an easter egg.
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
    model.ts                   Filter, FilterType, defineFilterType (incl. Editor)
    engine.ts                  parse / match / serialize
    filter-types.ts            booleanFilter, enumFilter, filterFor, defineFilters
    fields.ts                  catalogFilters = defineFilters(caseSchema, …)
    editors/                   ChannelEditor.tsx, FaderEditor.tsx, EditorSandbox.tsx (dev)
  url-state.ts                 useCatalogUrl
  use-catalog-results.ts       filters, then Fuse search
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

## Phase 2: Filter logic and editors (`features/catalog/filters/`)

Order: port the logic first, then build the editors directly in the sandbox. The prototype (`example/Filter`) stays untouched: it is only partly installed, and the editors get their look from `primitives.css`, which exists only in this repo.

### 2a. Port

- **Case schema:** move the schema out of `content.config.ts` into `src/features/cases/case-schema.ts`, which imports only `astro/zod`. `content.config.ts` and `fields.ts` both import it, so the island never pulls in `astro:content` or the `glob` loader. Confirm with a build.
- Add `featured: z.boolean().optional()` to the case schema. A missing value counts as `false`.
- Install `@tanstack/react-hotkeys` (needed for the `Hotkey` type in `model.ts`).
- Port `model.ts`, `engine.ts` and `filter-types.ts` from the prototype, using `astro/zod`. `matchesFilters` and the `{ field, value, negate }` filter shape stay as they are.
- **Schema-driven configuration:** `defineFilters(caseSchema, { status: { label, hotkey }, … })`. `filterFor` picks the filter type from the field's zod type:
  - `z.boolean()` → `booleanFilter` → `ChannelEditor`
  - `z.enum()` → `enumFilter` → `FaderEditor`
  - Unwraps `optional()` and `array()`. Any other type throws, naming the field.
- **`fields.ts`:** configures fields by data type only, e.g. `status: { label: "Status", hotkey: "S" }`. Explicit factories stay possible as an escape hatch. Fields: `status` (fader) and `featured` (channel). `q` is reserved for free text.
- **Editor contract:** `FilterEditorProps` gains `negate` and `onClear()`, and `onCommit(value, negate)` takes the negation. A filter type that sets `ownsNegation` (the fader and the channel) chooses is or is-not itself, so the drawer skips its `+` / `!` step for that field.

### 2b. Editors

Built and tried in the sandbox (`src/pages/sandbox/[name].astro`) against the real cases.

#### Channel: the boolean editor (`ChannelEditor`)

One mixing desk channel, like the `case` / `post` channels in [the sketch](../example/catalog-sketch.html).

- **Meter:** a vertical strip with one bar per entry. The bars for entries where the field is true are lit, from the bottom up. E.g. 10 entries, 2 featured: 2 of 10 bars lit. The count shows below the label.
- **Solo and mute:** S commits `{ value: true, negate: false }` (is), M commits `{ value: true, negate: true }` (is not). Pressing a lit key again clears the filter. Like the fader, the channel owns negation, so the drawer skips its `+` / `!` step.
- A muted channel's lit bars take the mute color.
- **Sounds:** `hover` on hover and focus of the keys, `toggle-on` / `toggle-off` for S and M.

The switch primitive (`input[type="checkbox"][role="switch"]`) is restyled as a short `Progress` bar row: an accent layer fills the bars one by one (25 ms per bar) and drains them in reverse. No editor uses it now. It stays for Astro pages, with a demo in the primitives sandbox.

#### Fader: the enum editor

A channel strip like a mixing desk fader.

- **Scale:** a vertical base-ui `Slider` with one detent per enum value. The value labels sit beside the slot like dB marks, first value on top. Each mark shows its count from `fieldValues`.
- **Cap:** a wide fader cap with an accent center line. Moving the cap only selects a value. It doesn't filter yet.
- **Solo and mute:** two keys (`data-ui="key"`) act on the value under the cap. The logic comes from the prototype:
  - **S** commits `{ value, negate: false }`: is.
  - **M** commits `{ value, negate: true }`: is not.
  - The prototype keeps one filter per field, so solo and mute are exclusive per strip ("exclusive solo"). Soloing another value moves the solo there.
  - Pressing a lit key again clears the filter (`onClear`).
  - The filtered value's mark lights up: accent for solo, a mute color for mute. While a value is soloed, the other marks dim (solo in place). A muted mark dims too.
- **Keyboard:**
  - Arrow keys, Page Up/Down and Home/End move the cap.
  - `aria-valuetext` reads e.g. "deployed, 3 entries, soloed".
  - The S and M keys are in the Tab order. While the cap has focus, `S` and `M` also work as shortcuts.
- **Sounds:** `hover` on hover and focus of the cap and keys, `snap` on each detent, `toggle-on` / `toggle-off` for S and M.
- **New token:** `--control-mute` for the mute LED. The palette has no red yet.
- **Sandbox:** a React island with a fader per enum field of the case schema, fed with the real cases.

### Rest

- `ChoiceEditor` is dropped. `YearRangeEditor` is deferred.
- **`url-state.ts`:** `useCatalogUrl` reads and writes `URLSearchParams` with `history.replaceState` (keeping `history.state` for the ClientRouter), and listens to `popstate` and `astro:after-swap`. The format is `?q=text&status=deployed&featured=-true`. The first render is empty, so server and client markup match; the URL filters apply right after hydration. The editor sandbox uses it.
- Pages outside the catalog that build `/catalog?…` links (e.g. tag links on case pages) call `writeCatalogUrl` in Astro frontmatter, never in a client `<script>`. Added with the first such link (Phase 3).

## Phase 3: Filter UI

- **`FilterForm.tsx`:** a `<form role="search" method="get" action="/catalog">` with chips, a search field (which also accepts the typed syntax), a reset button and an "add filter" button.
- **`FilterDrawer.tsx`:** a base-ui Drawer, as in the prototype.
  - Step 1 picks a field, as include or exclude. A field whose editor owns negation (the fader) skips the include/exclude choice.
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
  - Every change animates with GSAP Flip: leaving cards fade and blur out, staying cards glide to their new place, arriving cards fade and blur in. Flip clears its inline styles when done, so the case morph never snapshots a moved card. Reduced motion skips it (`gsap.matchMedia`).
- **Search** (`use-catalog-results.ts`), as in the prototype: structured filters first, then Fuse over `title`, `description` and `tech` (`threshold: 0.3`). While searching, cards are ordered by relevance.
  - Plain text searches as you type. Typed syntax applies on Enter.
  - A committed or cleared filter closes the drawer, as in the prototype, so the list's animation shows the change.
- **Sound effects:**
  - `toggle-on` / `toggle-off` when a filter changes
  - `hover` on hover and focus
  - `open` / `close` for the drawer
  - `undo` on reset
- **Hydration:** the first paint shows all entries. The URL filter then applies under the same Flip animation.

## Phase 4: Music-themed list (`views/`)

Depends on feedback on the sketch.

- **Mixer filters:** the Phase 2 faders, side by side as a desk.
  - Solo and mute come from the fader. Each mark's count works as its level.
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

### As built

- **`type` field:** `fields.ts` extends the case schema with `type: z.array(tagTypeSchema)`, filled by `catalogData()` from `tags[].type`. As an array of an enum it gets the fader ("Bus", hotkey `T`). Marks carry `data-value`, so architecture and engineering take purple and yellow on the desk and in the drawer.
- **`views/Mixer.tsx`:** every field's editor side by side. The drawer and its hotkeys stay as the keyboard path. The desk's levels count the entries the search and the _other_ fields' filters leave, so soloing one strip drops the others' levels. Fader marks gained a level meter (one segment per entry).
- **`views/Track.astro`:** the slot content, replacing the `CaseHeader` cards. Catalog numbers go by release order (oldest is `TR-001`). Duration counts whole months, inclusive (`timeline.ts`). Running entries end at build time and show a `Signal`. It carries the morph's view-transition names while transitioning.
- **`views/Tracklist.tsx`:** the shared `<ol>`. Sides are labelled per row (`A`, `B`, `A/B`, or none), not grouped, so the order stays newest first.
- **`views/Arrangement.tsx`:** the ruler, above the same `<ol>`, from `@container catalog (min-width: 56rem)`. Clip positions go into a generated `<style>` as `--start` / `--end`, since inline styles are not allowed.
- **Loop brace:** the year filter is still deferred, so for now the brace spans what currently plays. It becomes the year filter once `YearRangeEditor` exists.
- **Not checked in a browser yet**: Phase 5 covers the morph from a track row to the hero, Flip on lanes, and the narrow and wide layouts.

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
- The prototype reads top-level fields only. `type` sits in `tags[].type`, and the year comes from `startDate`/`endDate`, which are transformed to `Date`. Both need path support or a mapping in `fields.ts`.
- `kind` (case / post) comes with posts. It isn't in the case schema.
- After the port: delete `example/`.
