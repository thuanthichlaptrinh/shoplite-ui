import type { StatusTone } from '@repo/ui';
import { translate } from '@/locales/translate';
import type { TypeProduct } from '@/types/type-product';

/** At or below this, the seller is warned. */
export const LOW_STOCK = 5;

export const totalStock = (product: TypeProduct): number =>
  product.variants.reduce((sum, variant) => sum + (variant.is_active ? variant.stock : 0), 0);

/** What the seller needs to know first: hidden beats draft, draft beats sold out. */
export function productStatus(product: TypeProduct): { label: string; tone: StatusTone } {
  if (product.is_hidden) {
    return { label: translate('product', 'status_hidden'), tone: 'danger' };
  }
  if (product.status === 'DRAFT') {
    return { label: translate('product', 'status_draft'), tone: 'neutral' };
  }
  return totalStock(product) > 0
    ? { label: translate('product', 'status_selling'), tone: 'success' }
    : { label: translate('product', 'status_sold_out'), tone: 'warning' };
}
