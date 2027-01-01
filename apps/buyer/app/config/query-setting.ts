import { FEATURES } from '@/config/features';
import type { TypeProductSort } from '@/types/type-product';

export const PRODUCTS_PER_PAGE = 20;
export const HOME_PRODUCTS = 24;
export const FLASH_SALE_PRODUCTS = 6;

/** What sells comes first, once the API can tell. */
export const DEFAULT_SORT: TypeProductSort = FEATURES.salesSort ? 'popular' : 'newest';

export const QUERY_KEY = {
  getCategories: 'getCategories',
  getProductList: 'getProductList',
  getProductDetail: 'getProductDetail',
  getProductsByIds: 'getProductsByIds',
} as const;
