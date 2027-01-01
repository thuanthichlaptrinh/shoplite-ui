import { httpApi } from '@/api/http-api';
import { API_ENDPOINT } from '@/config/api-endpoint';
import type {
  TypeCategoryListParams,
  TypeCategoryListResponse,
  TypeCategorySaveRequest,
  TypeCategorySaveResponse,
  TypeCategoryTreeResponse,
  TypeCategoryUpdateRequest,
} from '@/types/type-category';

/** AD-01-API-01: one page of categories, parents and children alike. */
export function apiGetCategoryList(
  params: TypeCategoryListParams,
  signal?: AbortSignal,
): Promise<TypeCategoryListResponse> {
  return httpApi.get<TypeCategoryListResponse>(API_ENDPOINT.categories.list, { params, signal });
}

/** BU-01-API-01: the whole tree. Open to everyone. */
export function apiGetCategoryTree(signal?: AbortSignal): Promise<TypeCategoryTreeResponse> {
  return httpApi.get<TypeCategoryTreeResponse>(API_ENDPOINT.categories.tree, { signal });
}

/** AD-01-API-03: create a category. */
export function apiCreateCategory(body: TypeCategorySaveRequest): Promise<TypeCategorySaveResponse> {
  return httpApi.post<TypeCategorySaveResponse>(API_ENDPOINT.categories.list, body);
}

/** AD-01-API-04: update a category, or move it under another parent. */
export function apiUpdateCategory(id: number, body: TypeCategoryUpdateRequest): Promise<TypeCategorySaveResponse> {
  return httpApi.put<TypeCategorySaveResponse>(API_ENDPOINT.categories.detail(id), body);
}

/** AD-01-API-05: delete a category that has no products and no children. */
export function apiDeleteCategory(id: number, lockVersion: number): Promise<void> {
  return httpApi.delete(API_ENDPOINT.categories.detail(id), { params: { lock_version: lockVersion } });
}
