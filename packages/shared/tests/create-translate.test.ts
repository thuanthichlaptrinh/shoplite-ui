import { expect, it } from 'vitest';
import { createTranslate } from '../src';

const dictionaries = { vi: { cart: { total: 'Tổng {{count}}' } }, en: { cart: { total: 'Total {{count}}' } } };

it('uses the dictionary of the locale and fills in values', () => {
  expect(createTranslate(dictionaries, () => 'vi')('cart', 'total', { count: 3 })).toBe('Tổng 3');
  expect(createTranslate(dictionaries, () => 'en')('cart', 'total', { count: 3 })).toBe('Total 3');
});
