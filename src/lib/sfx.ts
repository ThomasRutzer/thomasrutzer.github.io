import { createUISFX, type UISFXPlayer } from "uisfx";

export type Cue = Parameters<UISFXPlayer["play"]>[0];

let instance: UISFXPlayer | null = null;

const listeners = new Set<(enabled: boolean) => void>();

export function setSFXEnabled(enabled: boolean): void {
  getSFX().setEnabled(enabled);
  listeners.forEach((fn) => fn(enabled));
}

export function onSFXEnabledChange(fn: (enabled: boolean) => void): () => void {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

export function getSFX(): UISFXPlayer {
  instance ??= createUISFX({
    pack: "minimal",
    preferences: { key: "uisfx:preferences" },
  });

  const player = instance;
  return {
    ...player,
    play(cue, options) {
      void player.unlock();
      return player.play(cue, options);
    },
  };
}

const canHover = () => window.matchMedia("(hover: hover)").matches;

// Only keyboard focus plays: a mouse click focuses the element right after
// pointerenter already played, which would sound twice.
const isKeyboardFocus = (el: Element) => el.matches(":focus-visible");

/**
 * React props that play the hover cue on hover (pointer devices only) and on
 * focus, the counterpart of `bindHoverFocusSFX` for islands.
 */
export const hoverFocusSFX = {
  onPointerEnter: () => {
    if (canHover()) getSFX().play("hover");
  },
  onFocus: () => {
    getSFX().play("hover");
  },
};

/**
 * Programmatic hover/focus SFX, for elements that need a `skip` rule (e.g.
 * the selected tab). Plain elements use `data-sfx-on-hover-focus` instead.
 */
export function bindHoverFocusSFX(
  elements: Iterable<HTMLElement>,
  opts: {
    cue?: Cue;
    skip?: (el: HTMLElement) => boolean;
  } = {},
): void {
  const { cue = "hover", skip } = opts;
  const sfx = getSFX();
  const hover = canHover();

  const play = (el: HTMLElement) => {
    if (!skip?.(el)) sfx.play(cue);
  };

  for (const el of elements) {
    if (hover) el.addEventListener("pointerenter", () => play(el));
    el.addEventListener("focus", () => {
      if (isKeyboardFocus(el)) play(el);
    });
  }
}

let installed = false;

/**
 * Plays a sound when an element with `data-sfx-on-hover-focus` is hovered or
 * gets keyboard focus. The value is the cue; empty means "hover". Disabled
 * elements stay silent.
 */
export function installHoverFocusSFX(): void {
  if (installed) return;
  installed = true;

  const find = (target: EventTarget | null) => {
    const el = (target as Element | null)?.closest<HTMLElement>(
      "[data-sfx-on-hover-focus]",
    );
    if (!el || el.matches(":disabled, [aria-disabled='true']")) return null;
    return el;
  };

  const play = (el: HTMLElement) =>
    getSFX().play((el.dataset.sfxOnHoverFocus || "hover") as Cue);

  if (canHover()) {
    // pointerover bubbles, pointerenter does not. Ignore moves between an
    // element's own children so it plays once, like pointerenter.
    document.addEventListener("pointerover", (e) => {
      const el = find(e.target);
      if (el && !el.contains(e.relatedTarget as Node | null)) play(el);
    });
  }

  document.addEventListener("focusin", (e) => {
    const el = find(e.target);
    if (el && el === e.target && isKeyboardFocus(el)) play(el);
  });
}
