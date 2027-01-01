import type { TypeCartLine } from '@/lib/hooks/cart/use-cart-lines';

/** A line can be bought only when the whole quantity is in stock (CART-05). */
export function isAvailable({ variant, quantity }: TypeCartLine): boolean {
  return variant.stock >= quantity;
}

export function groupByShop(lines: TypeCartLine[]) {
  const groups = new Map<number, { shop: TypeCartLine['product']['shop']; lines: TypeCartLine[] }>();
  for (const line of lines) {
    const { shop } = line.product;
    const group = groups.get(shop.id) ?? { shop, lines: [] };
    group.lines.push(line);
    groups.set(shop.id, group);
  }
  return [...groups.values()];
}

/** For display only. The server computes the amount to pay (ORD-03). */
export function sumLines(lines: TypeCartLine[]) {
  return lines.reduce(
    (sum, { variant, quantity }) => ({
      quantity: sum.quantity + quantity,
      amount: sum.amount + variant.price * quantity,
    }),
    { quantity: 0, amount: 0 },
  );
}
