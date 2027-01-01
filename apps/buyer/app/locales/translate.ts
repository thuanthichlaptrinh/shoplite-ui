import { createTranslate, getLocale } from '@repo/shared';
import { en } from './en';
import { vi } from './vi';

const dictionaries = { vi, en };

export const translate = createTranslate(dictionaries);

/** Accepts an error code or a message_key. The server's own message is never shown. */
export function translateError(key: string): string {
  const errors: Record<string, string> = dictionaries[getLocale()].errors;
  return errors[key] ?? errors.unknown!;
}
