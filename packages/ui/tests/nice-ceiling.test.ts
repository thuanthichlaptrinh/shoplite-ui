import { expect, it } from 'vitest';
import { niceCeiling } from '../src/dashboard/nice-ceiling';

it.each([
  [0, 1],
  [1, 1],
  [950, 1000],
  [3_200_000, 4_000_000],
  [8_100_000, 10_000_000],
])('niceCeiling(%d) -> %d', (value, expected) => {
  expect(niceCeiling(value)).toBe(expected);
});
