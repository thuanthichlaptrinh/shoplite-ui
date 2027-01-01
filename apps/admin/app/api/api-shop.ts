import { respondData, type TypeDataResponse, type TypePaginatedResponse } from '@repo/shared';
import { listShopNames, listShops, setShopStatus, summarizeShops } from '@/mocks/marketplace';
import type { TypeShop, TypeShopListParams, TypeShopStatus, TypeShopSummary } from '@/types/type-shop';

// Not in shoplite-api yet, so VITE_USE_API has no effect here. Connecting it means replacing the body of each function.

/** GET /admin/shops */
export async function apiGetShopList(params: TypeShopListParams): Promise<TypePaginatedResponse<TypeShop>> {
  return listShops(params);
}

/** GET /admin/shops/summary */
export async function apiGetShopSummary(): Promise<TypeDataResponse<TypeShopSummary>> {
  return respondData(summarizeShops());
}

/** POST /admin/shops/{id}/suspend and /activate */
export async function apiSetShopStatus(id: number, status: TypeShopStatus): Promise<TypeDataResponse<TypeShop>> {
  return respondData(setShopStatus(id, status));
}

/** Choices of the shop filter on the product list. */
export async function apiGetShopNames(): Promise<TypeDataResponse<Pick<TypeShop, 'id' | 'name'>[]>> {
  return respondData(listShopNames());
}
