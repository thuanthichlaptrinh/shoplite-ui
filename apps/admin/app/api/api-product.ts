import { httpApi } from '@/api/http-api';
import { API_ENDPOINT } from '@/config/api-endpoint';
import type {
  TypeProductHideResponse,
  TypeProductListParams,
  TypeProductListResponse,
  TypeProductSummaryResponse,
} from '@/types/type-product';

/** AD-02-API-01: one page of products, newest change first unless sorted. */
export function apiGetProductList(
  params: TypeProductListParams,
  signal?: AbortSignal,
): Promise<TypeProductListResponse> {
  return httpApi.get<TypeProductListResponse>(API_ENDPOINT.products.list, { params, signal });
}

/** AD-02-API-06, AD-02-API-07: take a product away from the buyers, or give it back. */
export function apiSetProductHidden(id: number, isHidden: boolean): Promise<TypeProductHideResponse> {
  return httpApi.post<TypeProductHideResponse>(API_ENDPOINT.products.action(id, isHidden ? 'hide' : 'unhide'));
}

/** AD-02-API-08: the numbers on top of the list. */
export function apiGetProductSummary(signal?: AbortSignal): Promise<TypeProductSummaryResponse> {
  return httpApi.get<TypeProductSummaryResponse>(API_ENDPOINT.products.summary, { signal });
}
