import { useHotkeys, type Hotkey } from "@tanstack/react-hotkeys";
import type { FilterConfiguration, FilterField } from "./filters/model";

/** Focuses the search field. */
export const SEARCH_HOTKEY = "/" satisfies Hotkey;
/** Opens the filter drawer on its field list. */
export const DRAWER_HOTKEY = "F" satisfies Hotkey;
/** Clears the search text and all filters. */
export const RESET_HOTKEY = "R" satisfies Hotkey;

/** A hotkey as text; a sequence's chords are joined with spaces. */
export const shortcutText = (hotkey?: Hotkey) =>
  typeof hotkey === "string" ? hotkey : hotkey?.join(" ");

/** An action's label with its shortcut appended, e.g. "Add filter (F)". */
export const withShortcut = (label: string, hotkey?: Hotkey) =>
  hotkey ? `${label} (${shortcutText(hotkey)})` : label;

type Options = {
  configuration: FilterConfiguration;
  /** The drawer is open. */
  open: boolean;
  /** The drawer shows a field's editor (not the field list). */
  editing: boolean;
  /** There's a search or filter to reset. */
  canReset: boolean;
  onSearch(): void;
  onOpen(): void;
  onField(field: FilterField): void;
  onReset(): void;
};

/**
 * The catalog's hotkeys: `/` searches, `F` opens the drawer, `R` resets, and
 * each field's own key opens the drawer on that field. They're ignored while
 * typing. While an editor is open they're off, so its own keys (the fader's
 * `S` / `M`) win; the field list still takes field keys.
 */
export function useCatalogHotkeys({
  configuration,
  open,
  editing,
  canReset,
  onSearch,
  onOpen,
  onField,
  onReset,
}: Options) {
  useHotkeys(
    [
      {
        hotkey: SEARCH_HOTKEY,
        callback: onSearch,
        options: { enabled: !open },
      },
      { hotkey: DRAWER_HOTKEY, callback: onOpen, options: { enabled: !open } },
      {
        hotkey: RESET_HOTKEY,
        callback: onReset,
        options: { enabled: !open && canReset },
      },
      ...configuration.fields.flatMap((field) =>
        field.hotkey
          ? [
              {
                hotkey: field.hotkey,
                callback: () => onField(field),
                options: { enabled: !editing },
              },
            ]
          : [],
      ),
    ],
    { ignoreInputs: true, preventDefault: true },
  );
}
