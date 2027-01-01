/**
 * Where to go after signing in. The value comes from the address, so anybody can put a link to another site in there:
 * only paths inside this one are accepted.
 */
export function readReturnPath(search: URLSearchParams, fallback = '/'): string {
  const path = search.get('return_to') ?? '';
  const isInside = path.startsWith('/') && new URL(path, 'http://here').origin === 'http://here';
  return isInside ? path : fallback;
}

/** "/login?return_to=…" for the address the user wanted to open. */
export function loginPath(wanted: string): string {
  return wanted === '/' ? '/login' : `/login?${new URLSearchParams({ return_to: wanted })}`;
}
