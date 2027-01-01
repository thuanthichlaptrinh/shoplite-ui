import { ApiError } from '@repo/api';

/** Errors in the shape the real API uses (docs/api-conventions.md of shoplite-api). */
export const failField = (field: string, messageKey: string, code = 'VALIDATION_FAILED') =>
  new ApiError(422, code, [{ field, rule: messageKey.split('.').at(-1)!, message_key: messageKey, params: {} }]);
export const failRule = (field: string, rule: string) => failField(field, `business.${rule}`, 'BUSINESS_RULE_CONFLICT');
export const notFound = () => new ApiError(404, 'NOT_FOUND');
export const staleVersion = () =>
  new ApiError(409, 'DB_OPTIMISTIC_LOCK_FAILED', [
    { field: 'lock_version', rule: 'optimistic_lock', message_key: 'optimistic_lock', params: {} },
  ]);
export const invalidTransition = () => new ApiError(409, 'INVALID_STATE_TRANSITION');
