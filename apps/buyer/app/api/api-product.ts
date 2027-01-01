import { httpApi } from '@/api/http-api';
import { API_ENDPOINT } from '@/config/api-endpoint';
import type {
  TypeCategoryListResponse,
  TypeProductDetailResponse,
  TypeProductListParams,
  TypeProductListResponse,
} from '@/types/type-product';

/** BU-01-API-01: the whole tree. */
export function apiGetCategories(signal?: AbortSignal): Promise<TypeCategoryListResponse> {
  return httpApi.get<TypeCategoryListResponse>(API_ENDPOINT.categories, { signal });
}

/** BU-01-API-02: one page of products on sale. */
export function apiGetProductList(
  params: TypeProductListParams,
  signal?: AbortSignal,
): Promise<TypeProductListResponse> {
  return httpApi.get<TypeProductListResponse>(API_ENDPOINT.products.list, { params, signal });
}

/** BU-04-API-01: phase 3, see FEATURES.productDetail. */
export function apiGetProductDetail(id: number, signal?: AbortSignal): Promise<TypeProductDetailResponse> {
  return httpApi.get<TypeProductDetailResponse>(API_ENDPOINT.products.detail(id), { signal });
}
