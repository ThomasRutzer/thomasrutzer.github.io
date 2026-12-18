import { Drawer } from "@base-ui/react/drawer";
import { haptics } from "@lib/haptics";
import { hoverFocusSFX } from "@lib/sfx";
import { useRef } from "react";
import type { Filter, FilterConfiguration, FilterField } from "./filters/model";
import { DRAWER_HOTKEY, shortcutText, withShortcut } from "./hotkeys";
import "./FilterDrawer.css";

/** Which editor the drawer shows: none (the field list) or one field's. */
export type DrawerStep = { field: FilterField; negate: boolean } | null;

type Props = {
  configuration: FilterConfiguration;
  filters: readonly Filter[];
  /** A field's values across all entries, for the editors' counts. */
  fieldValues(field: string): unknown[];
  open: boolean;
  step: DrawerStep;
  onOpenChange(open: boolean): void;
  onStepChange(step: DrawerStep): void;
  /** Sets (or with `undefined`, removes) a field's filter. */
  onFilter(field: string, filter: Filter | undefined): void;
};

/**
 * The base-ui drawer, as in the prototype: step 1 picks a field, step 2 shows
 * its editor. A field whose editor owns negation (fader, channel) is picked
 * with one button; any other field offers "is" and "is not".
 */
export default function FilterDrawer({
  configuration,
  filters,
  fieldValues,
  open,
  step,
  onOpenChange,
  onStepChange,
  onFilter,
}: Props) {
  const popupRef = useRef<HTMLDivElement>(null);
  const existing = step
    ? filters.find((filter) => filter.field === step.field.field)
    : undefined;
  const Editor = step?.field.Editor;

  // Like the prototype, a committed or cleared filter closes the drawer, so
  // the list's fade shows the change.
  const pick = (next: DrawerStep) => {
    haptics("select");
    onStepChange(next);
  };

  const done = (filter: Filter | undefined) => {
    if (!step) return;
    onFilter(step.field.field, filter);
    onOpenChange(false);
  };

  return (
    <Drawer.Root open={open} onOpenChange={onOpenChange} swipeDirection="down">
      <Drawer.Trigger
        render={
          <button
            type="button"
            data-variant="ghost"
            aria-keyshortcuts={DRAWER_HOTKEY}
            {...hoverFocusSFX}
          >
            {withShortcut("+ Filter", DRAWER_HOTKEY)}
          </button>
        }
      />
      <Drawer.Portal>
        <Drawer.Backdrop data-ui="drawer-backdrop" />
        <Drawer.Viewport data-ui="drawer-viewport">
          <Drawer.Popup
            ref={popupRef}
            tabIndex={-1}
            initialFocus={popupRef}
            data-ui="drawer-popup"
            data-filter-drawer
          >
            <div data-ui="drawer-handle" />
            <Drawer.Content>
              <Drawer.Title>
                {step ? step.field.label : "Add filter"}
              </Drawer.Title>
              <Drawer.Description>
                {step
                  ? step.field.ownsNegation
                    ? "Move the fader to a value. S keeps only that value, M hides it."
                    : `Choose the value the field ${step.negate ? "is not" : "is"}.`
                  : "Pick a field to filter by."}
              </Drawer.Description>

              {!step ? (
                <ul>
                  {configuration.fields.map((field) => (
                    <li key={field.field}>
                      {field.ownsNegation ? (
                        <button
                          type="button"
                          data-ui="key"
                          aria-keyshortcuts={shortcutText(field.hotkey)}
                          onClick={() => pick({ field, negate: false })}
                          {...hoverFocusSFX}
                        >
                          {withShortcut(field.label, field.hotkey)}
                        </button>
                      ) : (
                        <>
                          <span>{withShortcut(field.label, field.hotkey)}</span>
                          {[false, true].map((negate) => (
                            <button
                              key={String(negate)}
                              type="button"
                              data-ui="key"
                              onClick={() => pick({ field, negate })}
                              {...hoverFocusSFX}
                            >
                              {negate ? "is not" : "is"}
                            </button>
                          ))}
                        </>
                      )}
                    </li>
                  ))}
                </ul>
              ) : (
                <>
                  {Editor && (
                    <Editor
                      key={step.field.field}
                      value={existing?.value}
                      negate={existing?.negate ?? step.negate}
                      fieldValues={fieldValues(step.field.field)}
                      onCommit={(value, negate) =>
                        done({ field: step.field.field, value, negate })
                      }
                      onClear={() => done(undefined)}
                      onCancel={() => onStepChange(null)}
                    />
                  )}
                  <button
                    type="button"
                    data-ui="key"
                    onClick={() => pick(null)}
                    {...hoverFocusSFX}
                  >
                    ← All fields
                  </button>
                </>
              )}
            </Drawer.Content>
          </Drawer.Popup>
        </Drawer.Viewport>
      </Drawer.Portal>
    </Drawer.Root>
  );
}
