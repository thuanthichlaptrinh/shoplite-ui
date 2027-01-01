import { ApiError } from '@repo/api';
import type { TypeDataResponse, TypePaginatedResponse } from '@repo/shared';
import { listCategories, MOCK_PRODUCTS } from '@/mocks/products';
import { queryProducts } from '@/mocks/query-products';
import type { TypeCategory, TypeProductDetail, TypeProductListParams, TypeProductSummary } from '@/types/type-product';

// The buyer API does not exist yet (tasks M1-API-08, M3-API-05). These functions already have the shape of the
// real calls, so connecting it means replacing the bodies here and deleting app/mocks.

/** GET /buyer/categories */
export async function apiGetCategories(): Promise<TypeDataResponse<TypeCategory[]>> {
  return { data: listCategories() };
}

/** GET /buyer/products */
export async function apiGetProductList(
  params: TypeProductListParams,
): Promise<TypePaginatedResponse<TypeProductSummary>> {
  return queryProducts(MOCK_PRODUCTS, params);
}

/** GET /buyer/products/{id} */
export async function apiGetProductDetail(id: number): Promise<TypeDataResponse<TypeProductDetail>> {
  const product = MOCK_PRODUCTS.find((item) => item.id === id);
  if (!product) {
    throw new ApiError(404, 'NOT_FOUND');
  }
  return { data: product };
}

/** Replaced by GET /buyer/cart, which returns the items with their current price and stock. */
export async function apiGetProductsByIds(ids: number[]): Promise<TypeDataResponse<TypeProductDetail[]>> {
  return { data: MOCK_PRODUCTS.filter((product) => ids.includes(product.id)) };
}
