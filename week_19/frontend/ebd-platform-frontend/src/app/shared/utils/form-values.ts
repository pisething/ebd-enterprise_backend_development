import type { FormField } from '../models/form-field';

export function initialFormValues(
  fields: readonly FormField[],
  initial: Record<string, unknown>,
): Record<string, string> {
  return Object.fromEntries(
    fields.map((field) => {
      const value = initial[field.key] ?? field.initial ?? '';
      return [field.key, String(value)];
    }),
  );
}

export function serializeFormValues(
  fields: readonly FormField[],
  values: Record<string, string>,
): Record<string, unknown> {
  return Object.fromEntries(
    fields.map((field) => {
      const value = values[field.key] ?? '';
      if (value === '') return [field.key, null];
      if (field.type === 'number') return [field.key, Number(value)];
      if (field.type === 'uuid-list') {
        return [
          field.key,
          value
            .split(',')
            .map((item) => item.trim())
            .filter(Boolean),
        ];
      }
      return [field.key, value];
    }),
  );
}
