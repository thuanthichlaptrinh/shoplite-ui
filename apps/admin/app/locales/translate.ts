import { vi } from './vi';

type Group = Exclude<keyof typeof vi, 'errors'>;

export function translate<G extends Group>(
  group: G,
  key: keyof (typeof vi)[G] & string,
  values: Record<string, string | number> = {},
): string {
  const template = vi[group][key] as string;
  return template.replace(/\{\{(\w+)\}\}/g, (_, name: string) => String(values[name] ?? ''));
}

/** Accepts an error code or a message_key. The server's own message is never shown. */
export function translateError(key: string): string {
  return (vi.errors as Record<string, string>)[key] ?? vi.errors.unknown;
}
