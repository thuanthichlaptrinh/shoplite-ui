import { ApiError } from '@repo/api';
import { translateError } from '@/locales/translate';

/** The most specific message: the first detail, otherwise the error code. */
export function getErrorMessage(error: unknown): string {
  return error instanceof ApiError ? translateError(error.details[0]?.message_key ?? error.code) : translateError('');
}
