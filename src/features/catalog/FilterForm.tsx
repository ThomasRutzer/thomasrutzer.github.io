import { haptics } from "@lib/haptics";
import { hoverFocusSFX } from "@lib/sfx";
import {
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type SubmitEvent,
} from "react";
import FilterChip from "./FilterChip";
// Filter drawer disabled for the first release.
// import FilterDrawer, { type DrawerStep } from "./FilterDrawer";
import type { DrawerStep } from "./FilterDrawer";
import {
  hasFilterSyntax,
  parseFilterInput,
  withFilter,
} from "./filters/engine";
import type { Filter, FilterConfiguration } from "./filters/model";
import { RESET_HOTKEY, useCatalogHotkeys, withShortcut } from "./hotkeys";
import { CATALOG_BASE } from "@lib/routes";
import "./FilterForm.css";

type Props = {
  configuration: FilterConfiguration;
  text: string;
  filters: Filter[];
  /** Parse errors from the URL. */
  urlErrors: string[];
  fieldValues(field: string): unknown[];
  /** Live count, e.g. "3 of 7 entries". */
  status: ReactNode;
  onCommit(text: string, filters: Filter[]): void;
  onReset(): void;
};

export default function FilterForm({
  configuration,
  text,
  filters,
  urlErrors,
  fieldValues,
  status,
  onCommit,
  onReset,
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [draft, setDraft] = useState(text);
  const [errors, setErrors] = useState<string[]>([]);
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<DrawerStep>(null);

  // Text set from outside (URL, back / forward, reset) replaces the draft,
  // unless the draft is the same search still being typed.
  useEffect(() => {
    setDraft((current) =>
      current.trim() === text || hasFilterSyntax(current) ? current : text,
    );
  }, [text]);

  const openDrawer = (next: DrawerStep) => {
    setStep(next);
    if (!open) haptics("open");
    setOpen(true);
  };

  const handleOpenChange = (next: boolean) => {
    if (next === open) return;
    haptics(next ? "open" : "close");
    setOpen(next);
    if (!next) setStep(null);
  };

  const canReset = Boolean(text || draft || filters.length);

  useCatalogHotkeys({
    configuration,
    open,
    editing: open && step !== null,
    canReset,
    onSearch: () => inputRef.current?.focus(),
    onOpen: () => openDrawer(null),
    onField: (field) => openDrawer({ field, negate: false }),
    onReset: handleReset,
  });

  function handleChange(value: string) {
    setDraft(value);
    setErrors([]);
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = parseFilterInput(draft, configuration);
    if (parsed.errors.length) {
      setErrors(parsed.errors);
      haptics("error");
      return;
    }
    haptics(parsed.filters.length ? "toggle-on" : "press");
    const next = parsed.filters.reduce(
      (all, filter) => withFilter(all, filter.field, filter),
      filters,
    );
    setDraft(parsed.text);
    onCommit(parsed.text, next);
  }

  function handleReset() {
    haptics("undo");
    setDraft("");
    setErrors([]);
    onReset();
    inputRef.current?.focus();
  }

  const allErrors = [...errors, ...urlErrors];

  return (
    <form
      role="search"
      method="get"
      action={CATALOG_BASE}
      autoComplete="off"
      data-filter-form
      onSubmit={handleSubmit}
    >
      <div>
        {/* Filter drawer (and its trigger) disabled for the first release.
        <FilterDrawer
          configuration={configuration}
          filters={filters}
          fieldValues={fieldValues}
          open={open}
          step={step}
          onOpenChange={handleOpenChange}
          onStepChange={setStep}
          onFilter={(field, filter) =>
            onCommit(text, withFilter(filters, field, filter))
          }
        />
        */}

        <label>
          <span>Search the catalog</span>
          <input
            ref={inputRef}
            type="search"
            name="q"
            value={draft}
            placeholder={`Search title, or try status:deployed`}
            aria-invalid={errors.length > 0 || undefined}
            aria-describedby={allErrors.length ? "catalog-errors" : undefined}
            onChange={(event) => handleChange(event.target.value)}
            {...hoverFocusSFX}
          />
        </label>

        <button type="submit" data-variant="primary" {...hoverFocusSFX}>
          Search
        </button>

        <button
          type="button"
          data-variant="ghost"
          disabled={!canReset}
          aria-keyshortcuts={RESET_HOTKEY}
          onClick={handleReset}
          {...hoverFocusSFX}
        >
          {withShortcut("Reset", RESET_HOTKEY)}
        </button>
      </div>

      {filters.length > 0 && (
        <ul aria-label="Active filters">
          {filters.map((filter) => (
            <FilterChip
              key={filter.field}
              filter={filter}
              definition={configuration.getField(filter.field)}
              onToggleNegate={() =>
                onCommit(
                  text,
                  filters.map((f) =>
                    f === filter ? { ...f, negate: !f.negate } : f,
                  ),
                )
              }
              onRemove={() => {
                onCommit(text, withFilter(filters, filter.field, undefined));
                inputRef.current?.focus();
              }}
            />
          ))}
        </ul>
      )}

      <p role="status" aria-atomic="true">
        {status}
      </p>

      {allErrors.length > 0 && (
        <p id="catalog-errors" role="alert">
          {allErrors.join(" ")}
        </p>
      )}
    </form>
  );
}
