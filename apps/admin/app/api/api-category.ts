import type { TypeDataResponse, TypePaginatedResponse } from '@repo/shared';
import { httpApi } from '@/api/http-api';
import { API_ENDPOINT } from '@/config/api-endpoint';
import { mockCategoryApi } from '@/mocks/categories';
import { env } from '@/schema/env';
import type {
  TypeCategory,
  TypeCategoryListParams,
  TypeCategoryNode,
  TypeCategoryPayload,
} from '@/types/type-category';

const realCategoryApi = {
  list: (params: TypeCategoryListParams) =>
    httpApi.get<TypePaginatedResponse<TypeCategory>>(API_ENDPOINT.categories.list, { params }),
  tree: () => httpApi.get<TypeDataResponse<TypeCategoryNode[]>>(API_ENDPOINT.categoryTree),
  create: (payload: TypeCategoryPayload) =>
    httpApi.post<TypeDataResponse<TypeCategory>>(API_ENDPOINT.categories.list, payload),
  update: (id: number, payload: TypeCategoryPayload & { lock_version: number }) =>
    httpApi.put<TypeDataResponse<TypeCategory>>(API_ENDPOINT.categories.detail(id), payload),
  remove: (id: number, lockVersion: number) =>
    httpApi.delete(API_ENDPOINT.categories.detail(id), { params: { lock_version: lockVersion } }),
};

export type TypeCategoryApi = typeof realCategoryApi;

/** This API exists in shoplite-api. Set VITE_USE_API=true to use it instead of the sample data. */
const categoryApi: TypeCategoryApi = env.VITE_USE_API ? realCategoryApi : mockCategoryApi;

export const apiGetCategoryList = categoryApi.list;
export const apiGetCategoryTree = categoryApi.tree;
export const apiCreateCategory = categoryApi.create;
export const apiUpdateCategory = categoryApi.update;
export const apiDeleteCategory = categoryApi.remove;
