import { formatPrice } from '@repo/shared';

/** "₫1.000" or "₫1.000 - ₫2.000". Empty when there is no price yet. */
export function priceRange(prices: (number | null | undefined)[]): string {
  const known = prices.filter((price): price is number => typeof price === 'number');
  if (known.length === 0) {
    return '';
  }
  const lowest = Math.min(...known);
  const highest = Math.max(...known);
  return lowest === highest ? formatPrice(lowest) : `${formatPrice(lowest)} - ${formatPrice(highest)}`;
}
