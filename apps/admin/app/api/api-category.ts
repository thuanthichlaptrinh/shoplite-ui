import type { TypeDataResponse, TypePaginatedResponse } from '@repo/shared';
import { httpApi } from '@/api/http-api';
import { API_ENDPOINT } from '@/config/api-endpoint';
import type { TypeCategory, TypeCategoryListParams, TypeCategoryPayload } from '@/types/type-category';

export const apiGetCategoryList = (params: TypeCategoryListParams) =>
  httpApi.get<TypePaginatedResponse<TypeCategory>>(API_ENDPOINT.categories.list, { params });

export const apiCreateCategory = (payload: TypeCategoryPayload) =>
  httpApi.post<TypeDataResponse<TypeCategory>>(API_ENDPOINT.categories.list, payload);

export const apiUpdateCategory = (id: number, payload: TypeCategoryPayload & { lock_version: number }) =>
  httpApi.put<TypeDataResponse<TypeCategory>>(API_ENDPOINT.categories.detail(id), payload);

export const apiDeleteCategory = (id: number, lockVersion: number) =>
  httpApi.delete(API_ENDPOINT.categories.detail(id), { params: { lock_version: lockVersion } });
