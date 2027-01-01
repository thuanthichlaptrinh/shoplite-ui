import { describe, expect, it } from 'vitest';
import { loginPath, readReturnPath } from '../src/utils/return-path';

const read = (value: string) => readReturnPath(new URLSearchParams({ return_to: value }));

describe('readReturnPath', () => {
  it('gives back the page the user came from', () => {
    const path = '/products?category_id=3&page=2';
    expect(readReturnPath(new URL(loginPath(path), 'http://here').searchParams)).toBe(path);
  });

  it.each(['https://evil.example', '//evil.example', '/\\evil.example', '/\t/evil.example', 'products', ''])(
    'goes home instead of to %j',
    (value) => {
      expect(read(value)).toBe('/');
    },
  );
});
