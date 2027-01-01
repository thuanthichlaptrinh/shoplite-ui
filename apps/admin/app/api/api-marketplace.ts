import type { TypeDataResponse, TypePaginatedResponse } from '@repo/shared';
import {
  buildDashboard,
  listProductCategories,
  listProducts,
  listShopNames,
  listShops,
  setProductHidden,
  setShopStatus,
  summarizeProducts,
  summarizeShops,
} from '@/mocks/marketplace';
import type { TypeDashboard } from '@/types/type-dashboard';
import type { TypeProduct, TypeProductListParams, TypeProductSummary } from '@/types/type-product';
import type { TypeShop, TypeShopListParams, TypeShopStatus, TypeShopSummary } from '@/types/type-shop';

// These APIs do not exist in shoplite-api yet, so VITE_USE_API has no effect here. Connecting one means replacing
// the body of its function.

type Option = { id: number; name: string };

/** GET /admin/dashboard?days= */
export async function apiGetDashboard(days: number): Promise<TypeDataResponse<TypeDashboard>> {
  return { data: buildDashboard(days) };
}

/** GET /admin/shops */
export async function apiGetShopList(params: TypeShopListParams): Promise<TypePaginatedResponse<TypeShop>> {
  return listShops(params);
}

/** GET /admin/shops/summary */
export async function apiGetShopSummary(): Promise<TypeDataResponse<TypeShopSummary>> {
  return { data: summarizeShops() };
}

/** POST /admin/shops/{id}/suspend and /activate */
export async function apiSetShopStatus(id: number, status: TypeShopStatus): Promise<TypeDataResponse<TypeShop>> {
  return { data: setShopStatus(id, status) };
}

/** GET /admin/products */
export async function apiGetProductList(params: TypeProductListParams): Promise<TypePaginatedResponse<TypeProduct>> {
  return listProducts(params);
}

/** GET /admin/products/summary */
export async function apiGetProductSummary(): Promise<TypeDataResponse<TypeProductSummary>> {
  return { data: summarizeProducts() };
}

/** POST /admin/products/{id}/hide and /unhide */
export async function apiSetProductHidden(id: number, isHidden: boolean): Promise<TypeDataResponse<TypeProduct>> {
  return { data: setProductHidden(id, isHidden) };
}

/** Choices of the filters on the product list. */
export async function apiGetProductFilters(): Promise<TypeDataResponse<{ categories: Option[]; shops: Option[] }>> {
  return { data: { categories: listProductCategories(), shops: listShopNames() } };
}
