# Glossary

Shared terms for this codebase. Use these names in code, file names, routes, UI copy and docs. If a term changes, update it here first.

## Catalog

A history of work **entries**. It lives at `/catalog`.

The name comes from a record label's _back catalogue_, where every release has a catalog number. The listing uses that metaphor, which honours the musician side of the site.

Don't call it the "archive" or the "overview". The word _archived_ is reserved for the case **status** value.

## Entry

One item in the catalog. Today every entry is a **case**. Later, entries will also include **posts**. In code: `CatalogEntry`.

## Case

A piece of client or personal work, from the `cases` content collection. Each case has its own **detail page** at `/cases/[slug]`, where the slug is the collection `id` (the file name). See [src/features/cases/cases.ts](../src/features/cases/cases.ts).

## Post

A blog entry. Planned; not built yet. It will appear in the catalog next to cases.

## Card

How an entry is shown inside the catalog. For cases, this is `CaseHeader` with `level={2}`, which Astro renders and passes into the island as a named slot.

## Detail page

The page for a single entry. Its top section is the **hero** (`CaseHeader` with `level={1}`). The card turns into the hero through a view transition, and back again.

## Status

The lifecycle stage of a case: `planned`, `progress`, `deployed` or `archived`. This is unrelated to the catalog.
