# ADR 0001: Sharing scripts, styles and the Panel with React Islands

- **Status:** Proposed
- **Date:** 2026-11-29

## Context

An upcoming feature needs a React Island: a hydrated React component inside an
Astro page. Until now the site is pure Astro. Behaviour lives in Astro
`<script>` blocks and in framework-agnostic modules in `src/lib/`. Styles are
global tokens and primitives (`src/styles/`) plus Astro scoped `<style>` blocks.

The Island has to share three things with the rest of the site without
duplicating them:

1. Scripts, mainly SFX (`src/lib/sfx.ts`)
2. Styles: tokens, primitives and component styles
3. The Panel (`src/components/Panel.astro`) as an ex

## Decision

### Setup

- Hydrate with `client:visible` by default. Use `client:load` only for Islands
  above the fold.
- Islands live in `src/components/islands/` as `*.tsx` with a co-located `*.css`.

### 1. Scripts

**`src/lib/*` stays framework-agnostic and is the single source of truth.**
Framework adapters are thin files next to the core (`*-react.ts`).

Astro `<script>` blocks and Islands are bundled by the same Vite/Rollup client
build. A module imported by both ends up in a shared chunk, so the `getSFX()`
singleton is one player across the page: pack, volume and the
`uisfx:preferences` state are shared.

Changes to `sfx.ts`:

- **Change emitter.** `uisfx` has no change event. Without one, an Island does
  not notice when the visitor flips the SFX toggle. `sfx.ts` gets
  `setSFXEnabled()` and `onSFXEnabledChange()`, and `SoundToggle.astro` uses
  `setSFXEnabled()` instead of calling `sfx.setEnabled()` directly.

  ```ts
  // src/lib/sfx.ts
  const listeners = new Set<(enabled: boolean) => void>();

  export function setSFXEnabled(enabled: boolean) {
    getSFX().setEnabled(enabled);
    listeners.forEach((fn) => fn(enabled));
  }

  export function onSFXEnabledChange(fn: (enabled: boolean) => void) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  }
  ```

- **React adapter** in `src/lib/sfx-react.ts`. `bindHoverFocusSFX` attaches
  listeners to existing DOM nodes, which does not fit React. The adapter offers
  the same behaviour through props and a hook:

  ```ts
  // src/lib/sfx-react.ts
  export function useSFXEnabled() {
    return useSyncExternalStore(
      onSFXEnabledChange,
      () => getSFX().isEnabled(),
      () => true, // server snapshot
    );
  }

  // Hover and focus share one cue.
  export function hoverFocusSFX(cue: Cue = "hover") {
    const canHover = () => matchMedia("(hover: hover)").matches;
    return {
      onPointerEnter: () => canHover() && getSFX().play(cue),
      onFocus: () => getSFX().play(cue),
    };
  }

  // <button {...hoverFocusSFX()} onClick={() => getSFX().play("open")}>
  ```

- **Server rendering.** Islands are also rendered on the server. Call
  `getSFX()` only in event handlers and effects, never during render or at
  module top level.

The same pattern applies to other shared modules (GSAP helpers,
`patch-cable.ts`) once an Island needs them.

### 2. Styles

**Global styles apply to Islands as they are.** Islands render into the normal
DOM, not a shadow root, so these apply without any extra work:

- All tokens: `--font-step-*`, `--space-*`, `--color-*`, `--control-*`
- `reset.css` and `primitives.css`. Because they use element and `:where()`
  selectors, a plain `<button>`, `<select>`, `<input role="switch">`,
  `<fieldset>` or `[data-ui="key"]` in React gets the primitive look, focus
  ring and press effect.

**Component styles use a co-located CSS file with `@scope`.** Astro's scoped
`<style>` is not available in React. Options considered:

| Option                          | No structural classes?          | Decision   |
| ------------------------------- | ------------------------------- | ---------- |
| CSS Modules                     | No, needs a class on every node | Rejected   |
| CSS-in-JS / Tailwind            | No, and adds a new paradigm     | Rejected   |
| Co-located `.css` with `@scope` | Yes, tag selectors and one hook | **Chosen** |

```css
/* src/components/islands/Example.css */
@scope ([data-island="example"]) {
  :scope {
    display: grid;
    gap: var(--space-s);
  }

  button {
    &.active {
      /* classes only for state, as everywhere else */
    }
  }
}
```

The `.tsx` file imports its CSS (`import "./Example.css"`). Astro bundles it and
injects it with the Island. The root element carries `data-island="<name>"` as
its scope hook.

Island CSS is unlayered, so it beats the `reset` and `primitives` layers, the
same as Astro scoped styles do today.

**Tokens in JS** (canvas, WebAudio visuals) are read with
`getComputedStyle(el).getPropertyValue("--color-y100")`. Colour values are never
copied into TypeScript.

### 3. The Panel

Astro components cannot be rendered inside React.
For the Panel wraps the Island:

```astro
<Panel name="Example" rev="r1">
  <Example client:visible />
</Panel>
```

The Panel stays static HTML and only its content hydrates. There is no
duplication.

### Folder layout

```
src/lib/sfx.ts              core, plus the change emitter
src/lib/sfx-react.ts        React hook and helpers
src/components/islands/     *.tsx with co-located *.css
src/styles/panel.css        only with option B
```

## Consequences

- **Good:** one SFX player and one source of preferences across Astro and React.
  The SFX toggle stays in sync with every Island.
- **Good:** primitives and tokens style Islands for free. This keeps the
  tag-and-attribute approach worthwhile and makes CSS Modules unnecessary.
- **Good:** option A for the Panel costs nothing. Option B is a small refactor
  that does not break anything when it is done.
- **Cost:** a small adapter layer (`*-react.ts`) has to be kept in step with
  its core module.
- **Cost:** Island code must not touch browser-only APIs during render because
  of server rendering.
- **Follow-up:** once this is accepted, add **Island** to `GLOSSARY.md`.
