import type { CueName, PlayingSFX, PlayOptions } from "uisfx";
import { getSFX } from "./sfx";

/**
 * Vibration patterns in ms. A number is one pulse; an array alternates
 * vibrate / pause. The iOS fallback cannot shape a pulse, it only ticks.
 */
const VIBRATIONS = {
  selection: 14,
  light: 22,
  rigid: 26,
  soft: 30,
  medium: 38,
  heavy: 55,
  success: [22, 60, 34],
  warning: [38, 80, 38],
  error: [42, 50, 42, 50, 42],
} satisfies Record<string, number | number[]>;

type Vibration = keyof typeof VIBRATIONS;

/**
 * Which vibration goes with which SFX cue. Cues not listed here (hover,
 * focus, loops like "scanning") only play their sound.
 */
const CUE_VIBRATION: Partial<Record<CueName, Vibration>> = {
  press: "light",
  select: "selection",
  "toggle-on": "rigid",
  "toggle-off": "soft",
  open: "light",
  close: "soft",
  copy: "success",
  "drag-start": "light",
  snap: "selection",
  connect: "medium",
  drop: "soft",
  "invalid-drop": "warning",
  undo: "soft",
  error: "error",
};

// Two haptics closer than this feel like one buzz, so the second is dropped.
const DEDUPE_MS = 30;
let lastVibration = 0;

let iosSwitch: HTMLLabelElement | null = null;

/**
 * Safari has no Vibration API, but since iOS 18 toggling an
 * `<input type="checkbox" switch>` plays the system haptic. Clicking its
 * label toggles it without moving focus. iOS only plays it during a user
 * gesture.
 */
function tickIOSSwitch() {
  if (navigator.userActivation && !navigator.userActivation.isActive) return;

  if (!iosSwitch) {
    iosSwitch = document.createElement("label");
    iosSwitch.ariaHidden = "true";
    iosSwitch.inert = true;
    iosSwitch.style.cssText =
      "position:fixed;inset:0 auto auto 0;width:1px;height:1px;overflow:hidden;opacity:0.01;pointer-events:none;";

    const input = document.createElement("input");
    input.type = "checkbox";
    input.setAttribute("switch", "");
    input.tabIndex = -1;
    iosSwitch.append(input);

    // Keep the synthetic clicks from reaching page-level click listeners.
    iosSwitch.addEventListener("click", (e) => e.stopPropagation());
    document.body.append(iosSwitch);
  }

  iosSwitch.click();
}

function vibrate(kind: Vibration) {
  const now = performance.now();
  if (now - lastVibration < DEDUPE_MS) return;
  lastVibration = now;

  if (typeof navigator.vibrate === "function") {
    navigator.vibrate(VIBRATIONS[kind]);
  } else if (window.matchMedia("(pointer: coarse)").matches) {
    tickIOSSwitch();
  }
}

/**
 * Play an SFX cue together with its vibration, if it has one.
 * Both follow the SFX toggle: when SFX is off, nothing plays or vibrates.
 */
export function haptics(
  cue: CueName,
  options?: PlayOptions,
): PlayingSFX | null {
  const sfx = getSFX();
  if (!sfx.isEnabled()) return null;

  const kind = CUE_VIBRATION[cue];
  if (kind) vibrate(kind);
  return sfx.play(cue, options);
}

let installed = false;

/**
 * Plays `haptics(cue)` for any click on an element with
 * `data-haptics-on-click="<cue>"`. Disabled elements stay silent.
 */
export function installHaptics(): void {
  if (installed) return;
  installed = true;

  document.addEventListener("click", (e) => {
    const target = e.target as Element | null;
    const el = target?.closest<HTMLElement>("[data-haptics-on-click]");
    if (!el) return;
    if (el.matches(":disabled, [aria-disabled='true']")) return;

    const cue = el.dataset.hapticsOnClick as CueName | undefined;
    if (cue) haptics(cue);
  });
}
