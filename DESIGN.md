# Design

How the portfolio looks, how components are styled, and how they behave. For
what things are called, see [GLOSSARY.md](GLOSSARY.md).

## Tokens

- Fluid type scale: `--font-step-0` through `--font-step-4` (generated with Utopia, 360px → 1600px viewport)
- Fluid space scale: `--space-3xs` through `--space-3xl` with one-up pairs
- Color palette: dark theme (`--color-bg: #0c0c0e`) with purple (`--color-p*`) and yellow (`--color-y*`) accent families
- Layout: `--container-max: 80rem`, `.container` utility class centers content

## Fonts

Two custom fonts loaded via Astro's font API ([astro.config.mjs](astro.config.mjs)):

- `PPNeueMachinaInktrap` → `--font-title` (used for `h1` and hero text)
- `PPNeueMontrealText` → `--font-main` (body font)

## Component styles

- **No BEM or class-based selectors in component styles.** Use Astro scoped `<style>` blocks with HTML tag selectors and native CSS nesting. Classes are never used for structural naming or for variants/states (see [Variants and states](#variants-and-states)); the only class hooks are the context classes `.accent-*` and `.surface-dark`.
- **NEVER** use inline style attributes

### Variants and states

Variants and states are data attributes, never modifier classes.

- **Variant** (a fixed choice from props): `data-<name>="<value>"`, e.g. `data-variant="inset"`, `data-size="s"`.
- **Boolean variant or state**: only present when true, e.g. `data-active`, `data-ongoing`. Pass `|| undefined` so a falsy value leaves the attribute off. Do not write `data-active="false"`.
- **Prefer ARIA** when a native or ARIA attribute already describes the state (`aria-selected`, `aria-pressed`, `aria-expanded`, `hidden`, `:disabled`). Do not duplicate it in a `data-*` attribute.
- Style them with attribute selectors nested under the element.

```astro
---
const { variant = "default", active } = Astro.props;
---

<section data-variant={variant} data-active={active || undefined}>
  <slot />
</section>

<style>
  section {
    border: 1px solid var(--color-muted);

    &[data-variant="inset"] {
      background: var(--color-surface-dark);
    }
    &[data-active] {
      border-color: var(--color-p100);
    }
  }
</style>
```

Exception: the context classes `.accent-*` and `.surface-dark` stay classes for now. They set tokens for a whole subtree rather than describing one element.

## Interaction

- All interactive UI elements must be reachable via Keyboard
- All interactive UI elements should at least be checked for sound effects, hover and focus should use the same; Click another one.
- For content switches, a tuple of fade and blur should make the change obvious
- When a keyboard shortcut for an action is available, append it to the matching label with (SHORTCUT)
