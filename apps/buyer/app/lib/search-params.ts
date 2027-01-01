import { PRODUCTS_PER_PAGE } from '@/config/query-setting';
import { PRODUCT_SORTS, type TypeProductListParams, type TypeProductSort } from '@/types/type-product';

function readNumber(search: URLSearchParams, key: string): number | undefined {
  const raw = search.get(key);
  const value = Number(raw);
  return raw && Number.isInteger(value) && value >= 0 ? value : undefined;
}

/** The address bar holds every filter, so a search can be shared and the back button works. */
export function parseProductSearch(search: URLSearchParams): TypeProductListParams {
  const sort = search.get('sort') as TypeProductSort;
  return {
    page: readNumber(search, 'page') || 1,
    per_page: PRODUCTS_PER_PAGE,
    sort: PRODUCT_SORTS.includes(sort) ? sort : 'popular',
    keyword: search.get('keyword')?.trim() || undefined,
    category_id: readNumber(search, 'category_id'),
    min_price: readNumber(search, 'min_price'),
    max_price: readNumber(search, 'max_price'),
    min_rating: readNumber(search, 'min_rating'),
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
