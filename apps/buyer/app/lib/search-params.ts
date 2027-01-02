import { MAX_INT4, readKeyword } from '@repo/shared';
import { FEATURES } from '@/config/features';
import { PRODUCTS_PER_PAGE } from '@/config/query-setting';
import { PRODUCT_SORTS, type TypeProductListParams, type TypeProductSort } from '@/types/type-product';

function readNumber(search: URLSearchParams, key: string): number | undefined {
  const raw = search.get(key);
  const value = Number(raw);
  return raw && Number.isInteger(value) && value >= 0 && value <= MAX_INT4 ? value : undefined;
}

const SALES_SORTS: readonly TypeProductSort[] = ['popular', 'best_selling'];

export const isSortAvailable = (sort: TypeProductSort, { salesSort }: Pick<typeof FEATURES, 'salesSort'> = FEATURES) =>
  salesSort || !SALES_SORTS.includes(sort);

/** The address bar holds every filter, so a search can be shared and the back button works. */
export function parseProductSearch(
  search: URLSearchParams,
  features: Pick<typeof FEATURES, 'salesSort' | 'priceFilter' | 'ratingFilter'> = FEATURES,
): TypeProductListParams {
  const sort = PRODUCT_SORTS.find((item) => item === search.get('sort') && isSortAvailable(item, features));
  // A link may carry what the API cannot do yet. It would answer 422, so leave it out.
  return {
    page: readNumber(search, 'page') || 1,
    per_page: PRODUCTS_PER_PAGE,
    sort: sort ?? (features.salesSort ? 'popular' : 'newest'),
    keyword: readKeyword(search),
    category_id: readNumber(search, 'category_id') || undefined,
    min_price: features.priceFilter ? readNumber(search, 'min_price') : undefined,
    max_price: features.priceFilter ? readNumber(search, 'max_price') : undefined,
    min_rating: features.ratingFilter ? readNumber(search, 'min_rating') : undefined,
  };
}

/** Applies changes to the current address. Anything but a page change goes back to page 1. */
export function updateProductSearch(
  search: URLSearchParams,
  changes: Partial<Omit<TypeProductListParams, 'per_page'>>,
): URLSearchParams {
  const next = new URLSearchParams(search);
  if (!('page' in changes)) {
    next.delete('page');
  }
  for (const [key, value] of Object.entries(changes)) {
    if (value === undefined || value === '') {
      next.delete(key);
    } else {
      next.set(key, String(value));
    }
  }
  return next;
}
