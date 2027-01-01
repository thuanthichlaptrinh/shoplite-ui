import { expect, it } from 'vitest';
import { isRepeated, toPayload, type TypeProductValues } from '@/lib/product-form';

const values: TypeProductValues = {
  name: '  Áo ',
  category_id: 1,
  description: '',
  images: [],
  has_options: true,
  option_name: ' Màu ',
  variants: [
    { id: 7, name: ' Đỏ ', sku: 'A1', price: 1000, stock: 2, is_active: false },
    { name: 'Xanh', price: 2000, stock: null, is_active: true },
  ],
};

it('trims texts and keeps the ids of existing variants', () => {
  expect(toPayload(values)).toMatchObject({
    name: 'Áo',
    option_name: 'Màu',
    variants: [
      { id: 7, name: 'Đỏ', sku: 'A1', price: 1000, stock: 2, is_active: false },
      { id: undefined, name: 'Xanh', sku: '', price: 2000, stock: 0, is_active: true },
    ],
  });
});

it('sends one active default variant when the product has no options', () => {
  const payload = toPayload({ ...values, has_options: false });
  expect(payload.option_name).toBe('');
  expect(payload.variants).toHaveLength(1);
  expect(payload.variants[0]).toMatchObject({ id: 7, name: 'Mặc định', is_active: true });
});

it('finds repeated names but ignores empty cells', () => {
  const rows = [
    { name: 'Đỏ', is_active: true },
    { name: ' đỏ ', is_active: true },
    { name: '', is_active: true },
    { name: '', is_active: true },
  ];
  expect(rows.map((_, index) => isRepeated(rows, index, 'name'))).toEqual([true, true, false, false]);
});
