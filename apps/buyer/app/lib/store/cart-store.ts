import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const MAX_QUANTITY = 99;

export type TypeCartItem = {
  product_id: number;
  variant_id: number;
  quantity: number;
};

type CartState = {
  /** Newest first. Prices are not kept: the cart always shows the current price (CART-04). */
  items: TypeCartItem[];
  /** Adds to the quantity already in the cart. Returns false when the limit is already reached. */
  add: (item: TypeCartItem, stock: number) => boolean;
  setQuantity: (variantId: number, quantity: number) => void;
  remove: (variantIds: number[]) => void;
};

/** Kept in the browser until the cart API exists (M4-API-01). */
export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      add: (item, stock) => {
        const { items } = get();
        const current = items.find((other) => other.variant_id === item.variant_id)?.quantity ?? 0;
        const quantity = Math.min(current + item.quantity, stock, MAX_QUANTITY);
        if (quantity <= current) {
          return false;
        }
        set({ items: [{ ...item, quantity }, ...items.filter((other) => other.variant_id !== item.variant_id)] });
        return true;
      },
      setQuantity: (variantId, quantity) =>
        set(({ items }) => ({
          items: items.map((item) => (item.variant_id === variantId ? { ...item, quantity } : item)),
        })),
      remove: (variantIds) =>
        set(({ items }) => ({ items: items.filter((item) => !variantIds.includes(item.variant_id)) })),
    }),
    { name: 'shoplite-cart' },
  ),
);
