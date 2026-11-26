import { getSFX, hoverFocusSFX } from "@lib/sfx";
import { useEffect, useRef, useState, type SubmitEvent } from "react";
import FilterChip from "./FilterChip";
import FilterDrawer, { type DrawerStep } from "./FilterDrawer";
import { hasFilterSyntax, parseFilterInput } from "./filters/engine";
import type { Filter, FilterConfiguration } from "./filters/model";
import { SEARCH_HOTKEY, useCatalogHotkeys } from "./hotkeys";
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
  status: string;
  onCommit(text: string, filters: Filter[]): void;
  onReset(): void;
};

/** Replaces a field's filter (one filter per field) or removes it. */
const withFilter = (
  filters: readonly Filter[],
  field: string,
  next: Filter | undefined,
) => [
  ...filters.filter((filter) => filter.field !== field),
  ...(next ? [next] : []),
];

/**
 * The catalog's search form: chips, a search field and the filter drawer.
 * Plain text searches as you type. Typed syntax (`status:deployed`,
 * `-featured:true`) applies on Enter. Without JS, it's a GET form that
 * reloads the catalog with `?q=…`.
 */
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
    if (!open) getSFX().play("open");
    setOpen(true);
  };

  const handleOpenChange = (next: boolean) => {
    if (next === open) return;
    getSFX().play(next ? "open" : "close");
    setOpen(next);
    if (!next) setStep(null);
  };

  useCatalogHotkeys({
    configuration,
    open,
    editing: open && step !== null,
    onSearch: () => inputRef.current?.focus(),
    onOpen: () => openDrawer(null),
    onField: (field) => openDrawer({ field, negate: false }),
  });

  function handleChange(value: string) {
    setDraft(value);
    setErrors([]);
    if (!hasFilterSyntax(value)) onCommit(value, filters);
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = parseFilterInput(draft, configuration);
    if (parsed.errors.length) {
      setErrors(parsed.errors);
      getSFX().play("error");
      return;
    }
    if (parsed.filters.length) getSFX().play("toggle-on");
    const next = parsed.filters.reduce(
      (all, filter) => withFilter(all, filter.field, filter),
      filters,
    );
    setDraft(parsed.text);
    onCommit(parsed.text, next);
  }

  function handleReset() {
    getSFX().play("undo");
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
        <label>
          <span>Search the catalog</span>
          <input
            ref={inputRef}
            type="search"
            name="q"
            value={draft}
            placeholder="Search, or try status:deployed"
            aria-invalid={errors.length > 0 || undefined}
            aria-describedby={allErrors.length ? "catalog-errors" : undefined}
            aria-keyshortcuts={SEARCH_HOTKEY}
            onChange={(event) => handleChange(event.target.value)}
            {...hoverFocusSFX}
          />
          <kbd aria-hidden="true">{SEARCH_HOTKEY}</kbd>
        </label>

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

        <button
          type="button"
          data-ui="key"
          disabled={!text && !draft && filters.length === 0}
          onClick={handleReset}
          {...hoverFocusSFX}
        >
          Reset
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

      <p role="status">{status}</p>

      {allErrors.length > 0 && (
        <p id="catalog-errors" role="alert">
          {allErrors.join(" ")}
        </p>
      )}
    </form>
  );
}
