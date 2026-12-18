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
- use inline style attributes only to set a value for CSS variables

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

-Every interactive element must be reachable via Keyboard

- Every interactive element qualifies for SFX; clicks also for Haptics. Hover and keyboard focus share one sound-only cue: add `data-sfx-on-hover-focus` (value optional, defaults to `hover`), or call `bindHoverFocusSFX` from [sfx.ts](src/lib/sfx.ts) when some elements must stay silent (e.g. the selected tab). Use `data-haptics-on-click="<cue>"` on the element, or call `haptics("<cue>")` from [haptics.ts](src/lib/haptics.ts) when the cue depends on state or happens after an async step. Do not call `getSFX().play()` for clicks.
- Every interactive element must glow on hover, and keyboard focus adds the focus ring to the same glow. Both come from the shared rule in [primitives.css](src/styles/primitives.css); do not restyle hover or focus per component.
  - The glow surrounds the element's box (a `box-shadow`), not its text or icon.
  - Its colour is `--glow-color`. It defaults to the text colour; controls with an accent border or fill use `--control-accent`. To change one element's glow, set `--glow-color` (or its hover text colour), not a new shadow. There are no per-colour glow tokens.
  - Text links and ghost buttons turn `--color-p300` on hover, and `--color-p100` inside `.surface-dark`.
  - A primitive that sets its own `transition` list must include `box-shadow`.
  - **Gate every `:hover` rule with `@media (hover: hover)`.** On touch devices a tap applies `:hover` and it sticks until the next tap elsewhere. Keep `:focus-visible` and `:active` outside the query; when a selector combines `:hover` with `:focus-visible`, split it. Hover sounds follow the same rule (see [sfx.ts](src/lib/sfx.ts)).
  - Exceptions: the Waveform markers keep their own hover and focus for now. The SFX toggle and the clipboard button have no glow (`--glow-strength: 0%`); they only change colour on hover.
- For content switches, a tuple of fade and blur should make the change obvious
- When a keyboard shortcut for an action is available, append it to the matching label with (SHORTCUT)

## Animations

Use CSS by default. Reach for GSAP only when CSS cannot express the motion cleanly.

**CSS** (`transition`, `@keyframes`) for:

- State changes driven by a selector: `:hover`, `:focus-visible`, `[data-*]`, `aria-*` (glows, colour shifts, the fade + blur on content switches).
- A single property or a short, self-contained loop on one element.
- Anything that must work before or without JavaScript.

**GSAP** for:

- **Sequences**: several steps or elements that must stay in sync on one timeline (the Hero intro, CaseIcon, ClipboardButton feedback).
- **Text splitting**: per-character or per-word motion with `SplitText`.
- **Gestures and physics**: drag, snapping, following the pointer (`Draggable` in the patch cable).
- **Values from JavaScript**: targets measured at runtime (positions, path points), or animation that reads its current value mid-flight (`gsap.getProperty`).
- **Interruption and control**: timelines that are paused, reversed, scrubbed or killed in response to input.

Rules:

- Do not mix both on the same property of the same element; a CSS `transition` fights GSAP's inline styles.
- Respect `prefers-reduced-motion` in both: a media query in CSS, `gsap.matchMedia()` in GSAP.
- Animate `transform` and `opacity` where possible, in either tool.
- Clean up GSAP work: kill tweens and timelines when the element leaves (`useGSAP` in React islands).
