import type { ZodSchema } from 'zod';

/**
 * Lightweight Zod adapter for @mantine/form `validate` option.
 * Maps Zod issue paths to field error messages without extra packages.
 */
export function zodValidate<TValues extends Record<string, unknown>>(
  schema: ZodSchema<TValues>,
) {
  return (values: TValues): Record<string, string> => {
    const result = schema.safeParse(values);
    if (result.success) return {};

    const errors: Record<string, string> = {};
    for (const issue of result.error.issues) {
      const path = issue.path.join('.');
      if (path && !errors[path]) {
        errors[path] = issue.message;
      }
    }
    return errors;
  };
}
