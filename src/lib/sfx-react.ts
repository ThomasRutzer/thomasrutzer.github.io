import { useSyncExternalStore } from "react";
import { getSFX, onSFXEnabledChange } from "./sfx";

export function useSFXEnabled(): boolean {
  return useSyncExternalStore(
    onSFXEnabledChange,
    () => getSFX().isEnabled(),
    () => true, // server snapshot
  );
}
