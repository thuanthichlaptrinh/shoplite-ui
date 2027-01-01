import { httpApi } from '@/api/http-api';
import { API_ENDPOINT } from '@/config/api-endpoint';
import type {
  TypeProductDetailResponse,
  TypeProductHideResponse,
  TypeProductListParams,
  TypeProductListResponse,
  TypeProductSaveRequest,
  TypeProductSummaryResponse,
  TypeProductUpdateRequest,
} from '@/types/type-product';

/** AD-02-API-01: one page of products, newest change first unless sorted. */
export function apiGetProductList(
  params: TypeProductListParams,
  signal?: AbortSignal,
): Promise<TypeProductListResponse> {
  return httpApi.get<TypeProductListResponse>(API_ENDPOINT.products.list, { params, signal });
}

/** AD-02-API-02: with the description, and the lock_version a form must start from. */
export function apiGetProductDetail(id: number, signal?: AbortSignal): Promise<TypeProductDetailResponse> {
  return httpApi.get<TypeProductDetailResponse>(API_ENDPOINT.products.detail(id), { signal });
}

/** AD-02-API-03: create a product. */
export function apiCreateProduct(body: TypeProductSaveRequest): Promise<TypeProductDetailResponse> {
  return httpApi.post<TypeProductDetailResponse>(API_ENDPOINT.products.list, body);
}

/** AD-02-API-04: update a product. 409 when somebody else saved first. */
export function apiUpdateProduct(id: number, body: TypeProductUpdateRequest): Promise<TypeProductDetailResponse> {
  return httpApi.put<TypeProductDetailResponse>(API_ENDPOINT.products.detail(id), body);
}

/** AD-02-API-05: delete a product. */
export function apiDeleteProduct(id: number, lockVersion: number): Promise<void> {
  return httpApi.delete(API_ENDPOINT.products.detail(id), { params: { lock_version: lockVersion } });
}

/** AD-02-API-06, AD-02-API-07: phase 3, see FEATURES.marketplace. */
export function apiSetProductHidden(id: number, isHidden: boolean): Promise<TypeProductHideResponse> {
  return httpApi.post<TypeProductHideResponse>(API_ENDPOINT.products.action(id, isHidden ? 'hide' : 'unhide'));
}

/** AD-02-API-08: phase 3, see FEATURES.marketplace. */
export function apiGetProductSummary(signal?: AbortSignal): Promise<TypeProductSummaryResponse> {
  return httpApi.get<TypeProductSummaryResponse>(API_ENDPOINT.products.summary, { signal });
}
