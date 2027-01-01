/** Whole percent off the original price, 0 when there is no discount. */
export function getDiscount({ price, original_price = price }: { price: number; original_price?: number }): number {
  return original_price > price ? Math.round((1 - price / original_price) * 100) : 0;
}
