import type { Filter, FilterConfiguration, ParseResult } from "./model";

export function parseFilter(
  configuration: FilterConfiguration,
  field: string,
  raw: string,
  negate = false,
): ParseResult<Filter> {
  const definition = configuration.fields.find(
    (entry) => entry.field === field,
  );
  if (!definition) {
    return { success: false, error: `Unknown filter field "${field}".` };
  }
  const result = definition.parse(raw);
  return result.success
    ? { success: true, value: { field, value: result.value, negate } }
    : { success: false, error: `${definition.label}: ${result.error}` };
}

/** Parses the typed syntax, e.g. `status:deployed -featured:true some text`. */
export function parseFilterInput(
  input: string,
  configuration: FilterConfiguration,
): { filters: Filter[]; text: string; errors: string[] } {
  const filters: Filter[] = [];
  const errors: string[] = [];
  const text = input.replace(
    /(^|\s)(-)?([A-Za-z_]\w*):("[^"]*"(?=\s|$)|[^\s]*)/g,
    (token, _space: string, negative: string, field: string, raw: string) => {
      if (raw.startsWith('"') && !raw.endsWith('"')) {
        errors.push(`${field}: Close the quoted value.`);
        return token;
      }
      const value = raw.startsWith('"') ? raw.slice(1, -1) : raw;
      const result = parseFilter(configuration, field, value, !!negative);
      if (!result.success) {
        errors.push(result.error);
        return token;
      }
      filters.push(result.value);
      return " ";
    },
  );
  return { filters, text: text.trim(), errors };
}

/** Replaces a field's filter (one filter per field) or removes it. */
export const withFilter = (
  filters: readonly Filter[],
  field: string,
  next: Filter | undefined,
): Filter[] => [
  ...filters.filter((filter) => filter.field !== field),
  ...(next ? [next] : []),
];

export function matchesFilters(
  record: Record<string, unknown>,
  filters: readonly Filter[],
  configuration: FilterConfiguration,
): boolean {
  return filters.every((filter) => {
    const matches = configuration
      .getField(filter.field)
      .matches(record[filter.field], filter.value);
    return filter.negate ? !matches : matches;
  });
}

/**
 * Whether the input holds typed syntax (`field:value`). Plain text searches
 * as you type; typed syntax applies on submit.
 */
export function hasFilterSyntax(input: string): boolean {
  return /(^|\s)-?[A-Za-z_]\w*:/.test(input);
}

/** Reads `{ status: ["deployed"], type: ["-architecture"] }`, e.g. from URLSearchParams. */
export function parseFilterState(
  state: Record<string, readonly string[]>,
  configuration: FilterConfiguration,
): { filters: Filter[]; errors: string[] } {
  const filters: Filter[] = [];
  const errors: string[] = [];
  for (const { field } of configuration.fields) {
    for (const raw of state[field] ?? []) {
      const negate = raw.startsWith("-");
      const result = parseFilter(
        configuration,
        field,
        negate ? raw.slice(1) : raw,
        negate,
      );
      if (result.success) filters.push(result.value);
      else errors.push(result.error);
    }
  }
  return { filters, errors };
}

export function serializeFilterState(
  filters: readonly Filter[],
  configuration: FilterConfiguration,
): Record<string, string[]> {
  for (const filter of filters) configuration.getField(filter.field);
  return Object.fromEntries(
    configuration.fields.map((definition) => [
      definition.field,
      filters
        .filter((filter) => filter.field === definition.field)
        .map(
          (filter) =>
            `${filter.negate ? "-" : ""}${definition.serialize(filter.value)}`,
        ),
    ]),
  );
}
