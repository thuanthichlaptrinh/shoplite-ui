import { ApiError } from '@repo/api';
import type { FormInstance } from 'antd';

const toPath = (field: string) => field.split('.').map((key) => (/^\d+$/.test(key) ? Number(key) : key));

/** `translateError` takes a message_key or an error code. */
export function createErrorHelpers(translateError: (key: string) => string) {
  return {
    /** The most specific message: the first detail, otherwise the error code. */
    getErrorMessage(this: void, error: unknown): string {
      return translateError(error instanceof ApiError ? (error.details[0]?.message_key ?? error.code) : '');
    },

    /**
     * Shows server errors under the matching form items; `variants.0.sku` finds its row.
     * Returns false when some error has no item in `fields`, so the caller must report it another way.
     */
    applyFormError(this: void, form: FormInstance, error: unknown, fields: readonly string[]): boolean {
      if (!(error instanceof ApiError) || error.details.length === 0) {
        return false;
      }
      const known = error.details.filter((detail) => fields.includes(detail.field.split('.')[0]!));
      form.setFields(
        known.map(({ field, message_key }) => ({ name: toPath(field), errors: [translateError(message_key)] })),
      );
      return known.length === error.details.length;
    },
  };
}
