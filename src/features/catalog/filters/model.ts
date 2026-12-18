import type { Hotkey } from "@tanstack/react-hotkeys";
import { z } from "astro/zod";
import { createElement, type ComponentType } from "react";

export type Filter<TQuery = unknown> = {
  field: string;
  value: TQuery;
  negate: boolean;
};

export type FilterEditorProps<TQuery, TField = unknown> = {
  value: TQuery | undefined;
  negate: boolean;
  fieldValues?: readonly TField[];
  onCommit(value: TQuery, negate: boolean): void;
  onClear(): void;
  onCancel(): void;
};

export type ParseResult<T> =
  | { success: true; value: T }
  | { success: false; error: string };

export type FilterTypeDefinition<TField, TQuery> = {
  label: string;
  querySchema: z.ZodType<TQuery>;
  Editor: ComponentType<FilterEditorProps<TQuery, TField>>;
  ownsNegation?: boolean;
  decode(raw: string): unknown;
  serialize(query: TQuery): string;
  format(query: TQuery): string;
  matches(fieldValue: TField, query: TQuery): boolean;
};

export type FilterType = {
  label: string;
  Editor: ComponentType<FilterEditorProps<unknown>>;
  ownsNegation: boolean;
  parse(raw: string): ParseResult<unknown>;
  serialize(query: unknown): string;
  format(query: unknown): string;
  matches(fieldValue: unknown, query: unknown): boolean;
};

export function defineFilterType<TField, TQuery>(
  fieldSchema: z.ZodType<TField>,
  definition: FilterTypeDefinition<TField, TQuery>,
): FilterType {
  const { querySchema, Editor } = definition;
  return {
    label: definition.label,
    ownsNegation: definition.ownsNegation ?? false,
    Editor: ({ value, negate, fieldValues, onCommit, onClear, onCancel }) =>
      createElement(Editor, {
        value: value === undefined ? undefined : querySchema.parse(value),
        negate,
        fieldValues: fieldValues?.flatMap((fieldValue) => {
          const result = fieldSchema.safeParse(fieldValue);
          return result.success ? [result.data] : [];
        }),
        onCommit: (query, nextNegate) =>
          onCommit(querySchema.parse(query), nextNegate),
        onClear,
        onCancel,
      }),
    parse(raw) {
      const result = querySchema.safeParse(definition.decode(raw));
      return result.success
        ? { success: true, value: result.data }
        : {
            success: false,
            error: result.error.issues.map((issue) => issue.message).join("; "),
          };
    },
    serialize: (query) => definition.serialize(querySchema.parse(query)),
    format: (query) => definition.format(querySchema.parse(query)),
    matches(fieldValue, query) {
      const result = fieldSchema.safeParse(fieldValue);
      return (
        result.success &&
        definition.matches(result.data, querySchema.parse(query))
      );
    },
  };
}

export type FilterField = FilterType & { field: string; hotkey?: Hotkey };

export type FilterConfiguration = {
  fields: readonly FilterField[];
  getField(field: string): FilterField;
};
