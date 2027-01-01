import { expect, it } from 'vitest';
import { formatCount, formatPrice } from '../src';

it('groups thousands in prices', () => {
  expect(formatPrice(1290000)).toBe('₫1.290.000');
});

it.each([
  [950, '950'],
  [12345, '12,3k'],
  [2500000, '2,5tr'],
])('formatCount(%d) -> %s', (count, expected) => {
  expect(formatCount(count)).toBe(expected);
});
