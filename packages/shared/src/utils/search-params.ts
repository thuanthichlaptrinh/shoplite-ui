import { KEYWORD_MAX_LENGTH, MAX_INT4 } from '../constants/limits';

/** Applies changes to the address. Anything but a page change goes back to page 1. */
export function updateSearch(
  search: URLSearchParams,
  changes: Record<string, string | number | undefined>,
): URLSearchParams {
  const next = new URLSearchParams(search);
  if (!('page' in changes)) {
    next.delete('page');
  }
  for (const [key, value] of Object.entries(changes)) {
    if (value === undefined || value === '') {
      next.delete(key);
    } else {
      next.set(key, String(value));
    }
  }
  return next;
}

export function readPositive(search: URLSearchParams, key: string): number | undefined {
  const value = Number(search.get(key));
  return Number.isInteger(value) && value > 0 && value <= MAX_INT4 ? value : undefined;
}

/** The value when it is one of the allowed ones, otherwise undefined. */
export function readOneOf<T extends string>(search: URLSearchParams, key: string, allowed: readonly T[]) {
  const value = search.get(key);
  return allowed.find((item) => item === value);
}

/** What is being searched for. Cut to what the API accepts, because anybody can edit the address. */
export const readKeyword = (search: URLSearchParams): string | undefined =>
  search.get('keyword')?.trim().slice(0, KEYWORD_MAX_LENGTH) || undefined;
