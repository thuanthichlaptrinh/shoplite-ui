import { expect, it } from 'vitest';
import { pageInRange, readKeyword, readPositive } from '../src';

it.each([
  [{ page: 4, per_page: 10, total: 30 }, 3],
  [{ page: 3, per_page: 10, total: 30 }, 3],
  [{ page: 2, per_page: 10, total: 0 }, 1],
])('pageInRange(%o) -> %d', (paged, expected) => {
  expect(pageInRange(paged)).toBe(expected);
});

it('never passes on what the API would refuse', () => {
  const search = new URLSearchParams({ page: '100000000000000000000', keyword: ` ${'a'.repeat(150)}` });
  expect(readPositive(search, 'page')).toBeUndefined();
  expect(readKeyword(search)).toHaveLength(100);
  expect(readKeyword(new URLSearchParams('keyword=%20'))).toBeUndefined();
});
