import { getLocale, type Locale } from './locale';

type Dictionary = Record<string, Record<string, string>>;

/** Same groups and keys as the Vietnamese dictionary, any text. A missing key is a type error. */
export type Translation<D extends Dictionary> = { [G in keyof D]: { [K in keyof D[G]]: string } };

/**
 * `{{name}}` in a text is replaced from `values`. The language is read at every call, so call it while rendering:
 * a text kept in a module constant would stay in the old language.
 */
export function createTranslate<D extends Dictionary>(
  dictionaries: { vi: D } & Record<Exclude<Locale, 'vi'>, Translation<D>>,
  readLocale: () => Locale = getLocale,
) {
  return function translate<G extends keyof D & string>(
    group: G,
    key: keyof D[G] & string,
    values: Record<string, string | number> = {},
  ): string {
    const dictionary: Dictionary = dictionaries[readLocale()];
    const template = dictionary[group]?.[key] ?? key;
    return template.replace(/\{\{(\w+)\}\}/g, (_, name: string) => String(values[name] ?? ''));
  };
}
