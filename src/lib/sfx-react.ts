import { useSyncExternalStore } from "react";
import { getSFX, onSFXEnabledChange, type Cue } from "./sfx";

export function useSFXEnabled(): boolean {
  return useSyncExternalStore(
    onSFXEnabledChange,
    () => getSFX().isEnabled(),
    () => true, // server snapshot
  );
}

/**
 * Props that play one cue on hover and on focus (they always share a sound).
 * Hover only plays on devices that can hover.
 *
 * @example
 * <button {...hoverFocusSFX()} onClick={() => getSFX().play("open")}>
 */
export function hoverFocusSFX(cue: Cue = "hover") {
  return {
    onPointerEnter: () => {
      if (matchMedia("(hover: hover)").matches) getSFX().play(cue);
    },
    onFocus: () => {
      getSFX().play(cue);
    },
  };
}
