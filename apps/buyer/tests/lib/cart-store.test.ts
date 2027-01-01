import { beforeEach, expect, it } from 'vitest';
import { useCartStore } from '@/lib/store/cart-store';

const item = { product_id: 1, variant_id: 10, quantity: 3 };

beforeEach(() => useCartStore.setState({ items: [] }));

it('adds to the quantity already in the cart, up to the stock', () => {
  const { add } = useCartStore.getState();
  expect(add(item, 5)).toBe(true);
  expect(add(item, 5)).toBe(true);
  expect(useCartStore.getState().items).toEqual([{ ...item, quantity: 5 }]);
  expect(add(item, 5)).toBe(false);
});
