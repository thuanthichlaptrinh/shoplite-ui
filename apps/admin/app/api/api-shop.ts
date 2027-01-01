import { respondData } from '@repo/shared';
import { listShopNames, listShops, setShopStatus, summarizeShops } from '@/mocks/marketplace';
import type {
  TypeShopListParams,
  TypeShopListResponse,
  TypeShopNamesResponse,
  TypeShopStatus,
  TypeShopStatusResponse,
  TypeShopSummaryResponse,
} from '@/types/type-shop';

// Sample data: shoplite-api does not have this yet. Connecting it means replacing the body with a call to httpApi.

/** GET /admin/shops */
export async function apiGetShopList(params: TypeShopListParams): Promise<TypeShopListResponse> {
  return listShops(params);
}

/** GET /admin/shops/summary */
export async function apiGetShopSummary(): Promise<TypeShopSummaryResponse> {
  return respondData(summarizeShops());
}

/** POST /admin/shops/{id}/suspend and /activate */
export async function apiSetShopStatus(id: number, status: TypeShopStatus): Promise<TypeShopStatusResponse> {
  return respondData(setShopStatus(id, status));
}

/** Choices of the shop filter on the product list. */
export async function apiGetShopNames(): Promise<TypeShopNamesResponse> {
  return respondData(listShopNames());
}
