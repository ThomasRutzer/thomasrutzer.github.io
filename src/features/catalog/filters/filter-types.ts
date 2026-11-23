import type { Hotkey } from "@tanstack/react-hotkeys";
import { z } from "astro/zod";
import { createElement } from "react";
import ChannelEditor from "./editors/ChannelEditor";
import FaderEditor from "./editors/FaderEditor";
import {
  defineFilterType,
  type FilterConfiguration,
  type FilterField,
  type FilterType,
} from "./model";

export type FieldOptions = { label: string; hotkey?: Hotkey };

/**
 * A boolean field. A missing value counts as `false`. The channel chooses
 * is (solo) or is not (mute) itself.
 */
export function booleanFilter({ label }: FieldOptions): FilterType {
  return defineFilterType(z.boolean().optional(), {
    label,
    querySchema: z.boolean(),
    ownsNegation: true,
    Editor: (props) => createElement(ChannelEditor, { ...props, label }),
    decode: (raw) =>
      ({ true: true, false: false })[raw.toLowerCase() as "true" | "false"] ??
      raw,
    serialize: (query) => String(query),
    format: (query) => (query ? "yes" : "no"),
    matches: (value, query) => (value ?? false) === query,
  });
}

/** An enum field. The fader chooses is (solo) or is not (mute) itself. */
export function enumFilter(
  values: readonly string[],
  { label }: FieldOptions,
): FilterType {
  const querySchema = z.string().refine((value) => values.includes(value), {
    message: `Choose one of: ${values.join(", ")}.`,
  });
  return defineFilterType(z.string(), {
    label,
    querySchema,
    ownsNegation: true,
    Editor: (props) =>
      createElement(FaderEditor, { ...props, label, options: values }),
    decode: (raw) =>
      values.find((value) => value.toLowerCase() === raw.toLowerCase()) ?? raw,
    serialize: (query) => query,
    format: (query) => query,
    matches: (value, query) => value.toLowerCase() === query.toLowerCase(),
  });
}

/** An array field matches when any of its elements matches. */
function forEachElement(type: FilterType): FilterType {
  const { Editor } = type;
  return {
    ...type,
    Editor: (props) =>
      createElement(Editor, {
        ...props,
        fieldValues: props.fieldValues?.flat(),
      }),
    matches: (fieldValue, query) =>
      Array.isArray(fieldValue) &&
      fieldValue.some((element) => type.matches(element, query)),
  };
}

/**
 * Picks the filter type from a field's zod type: `z.boolean()` gets the
 * switch, `z.enum()` the fader. Unwraps `optional()` and `array()`.
 */
export function filterFor(
  field: string,
  schema: unknown,
  options: FieldOptions,
): FilterType {
  let inner = schema;
  let isArray = false;
  for (;;) {
    if (inner instanceof z.ZodOptional) inner = inner.unwrap();
    else if (inner instanceof z.ZodArray && !isArray) {
      inner = inner.element;
      isArray = true;
    } else break;
  }

  let type: FilterType;
  if (inner instanceof z.ZodBoolean) type = booleanFilter(options);
  else if (inner instanceof z.ZodEnum)
    type = enumFilter(
      inner.options.filter((option) => typeof option === "string"),
      options,
    );
  else
    throw new Error(
      `Filter field "${field}" has no filter type for its schema. Use a boolean or enum, or pass a factory.`,
    );
  return isArray ? forEachElement(type) : type;
}

type FieldConfiguration<TSchema> =
  | FieldOptions
  /** Escape hatch: build the filter type yourself. */
  | ((fieldSchema: TSchema) => FilterType & { hotkey?: Hotkey });

/**
 * Configures filters from a schema. Each field's filter type (and editor)
 * follows from its zod type, e.g. `status: { label: "Status", hotkey: "S" }`.
 */
export function defineFilters<TShape extends z.ZodRawShape>(
  schema: z.ZodObject<TShape>,
  configuration: {
    [K in keyof TShape]?: FieldConfiguration<TShape[K]>;
  },
): FilterConfiguration {
  const fields: FilterField[] = [];
  for (const field in configuration) {
    const config = configuration[field];
    if (!config) continue;
    if (field === "q")
      throw new Error('Filter field "q" is reserved for search.');
    const fieldSchema = schema.shape[field];
    fields.push(
      typeof config === "function"
        ? { ...config(fieldSchema), field }
        : {
            ...filterFor(field, fieldSchema, config),
            hotkey: config.hotkey,
            field,
          },
    );
  }
  return {
    fields,
    getField(field) {
      const definition = fields.find((entry) => entry.field === field);
      if (!definition) throw new Error(`Unknown filter field "${field}".`);
      return definition;
    },
  };
}
