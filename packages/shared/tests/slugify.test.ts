import { expect, it } from 'vitest';
import { slugify } from '../src';

it.each([
  ['Điện thoại & Máy tính', 'dien-thoai-may-tinh'],
  ['  Áo  sơ-mi  ', 'ao-so-mi'],
  ['Giày 2027!', 'giay-2027'],
  ['***', ''],
])('slugify(%j) -> %j', (text, expected) => {
  expect(slugify(text)).toBe(expected);
});
