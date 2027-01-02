import { httpApi } from '@/api/http-api';
import { API_ENDPOINT } from '@/config/api-endpoint';
import type {
  TypeShopListParams,
  TypeShopListResponse,
  TypeShopStatus,
  TypeShopStatusResponse,
  TypeShopSummaryResponse,
} from '@/types/type-shop';

/** AD-04-API-01: one page of shops, newest first unless sorted. */
export function apiGetShopList(params: TypeShopListParams, signal?: AbortSignal): Promise<TypeShopListResponse> {
  return httpApi.get<TypeShopListResponse>(API_ENDPOINT.shops.list, { params, signal });
}

/** AD-04-API-02, AD-04-API-03: suspend a shop, or open it again. */
export function apiSetShopStatus(id: number, status: TypeShopStatus): Promise<TypeShopStatusResponse> {
  return httpApi.post<TypeShopStatusResponse>(
    API_ENDPOINT.shops.action(id, status === 'SUSPENDED' ? 'suspend' : 'activate'),
  );
}

/** AD-04-API-04: the number of shops in each status, and their sales. */
export function apiGetShopSummary(signal?: AbortSignal): Promise<TypeShopSummaryResponse> {
  return httpApi.get<TypeShopSummaryResponse>(API_ENDPOINT.shops.summary, { signal });
}
