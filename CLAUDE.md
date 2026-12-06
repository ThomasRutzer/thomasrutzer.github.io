# CLAUDE.md

## Project

Thomas Rutzer's personal portfolio, hosted at thomasrutzer.dev. Thomas' focus is a split between architecture & engineering unique interfaces & interactions. This two aspects are reflected visually, where architecture is visualized with a purple shade, and the execution of the UI in a yellow shaed. Beyond showcasing web development work, the design deliberately reflects his identity as a musician — aesthetic choices should honour both dimensions.

## Glossary

Shared terms (catalog, entry, case, card, …) are defined in [docs/glossary.md](docs/glossary.md). Use them in code, routes, UI copy and docs.

## Folder architecture

Feature-driven, with a shared layer:

- `src/features/<feature>/` holds everything one feature owns: components, React islands, CSS, logic and tests (e.g. `cases`, `catalog`, later `posts`). Import with `@features/*`.
- `src/components/` holds the shared design system (Panel, Dial, Jack, Signal, Waveform, NavLink, …), with no feature knowledge.
- `src/lib/` holds cross-cutting helpers (`page.ts`, `sfx.ts`, `routes.ts`).
- `src/pages/` holds thin routes only: load data, compose features.

Rules:

- Dependencies point one way: features may import `components/`, `layouts/` and `lib/`, never the reverse.
- Features import each other deliberately: `catalog` may use `cases` (and later `posts`); `cases` must not import `catalog`. Shared route constants live in `lib/routes.ts`.
- Move something to `components/` only once a second feature needs it.
- No barrel `index.ts` files: import files directly.

**Vocabulary** — [GLOSSARY.md](GLOSSARY.md) defines the project's domain terms. Use its terms in code, comments and conversation. When a new term is settled, or a word turns out to be ambiguous, update it right away.

## Commands

```sh
npm run dev       # dev server at localhost:4321
npm run build     # production build to ./dist/
npm run preview   # preview production build locally
npm run check-ts   # check .astro files
npm run check-prettier #check format
npm run format #fix format
```

## Design system

[DESIGN.md](DESIGN.md) holds the tokens, fonts, component styling rules and interaction rules. Follow it for every component. When a styling convention is settled, update it there, not here.

@DESIGN.md
