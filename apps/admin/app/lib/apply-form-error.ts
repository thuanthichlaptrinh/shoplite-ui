import { ApiError } from '@repo/api';
import type { FormInstance } from 'antd';
import { translateError } from '@/locales/translate';

/**
 * Shows server errors under the matching form items.
 * Returns false when some error has no item in `fields`, so the caller must report it another way.
 */
export function applyFormError(form: FormInstance, error: unknown, fields: readonly string[]): boolean {
  if (!(error instanceof ApiError) || error.details.length === 0) {
    return false;
  }

  const known = error.details.filter((detail) => fields.includes(detail.field));
  form.setFields(known.map(({ field, message_key }) => ({ name: field, errors: [translateError(message_key)] })));
  return known.length === error.details.length;
}
