import { respondData, type TypeDataResponse, type TypePaginatedResponse } from '@repo/shared';
import { httpApi } from '@/api/http-api';
import { API_ENDPOINT } from '@/config/api-endpoint';
import { mockProductApi, setProductHidden, summarizeProducts } from '@/mocks/marketplace';
import { env } from '@/schema/env';
import type {
  TypeProduct,
  TypeProductDetail,
  TypeProductListParams,
  TypeProductPayload,
  TypeProductSummary,
} from '@/types/type-product';

const { products } = API_ENDPOINT;

const realProductApi = {
  // Names the parameters one by one: the API refuses those of phase 3.
  list: ({ page, per_page, keyword, category_id }: TypeProductListParams) =>
    httpApi.get<TypePaginatedResponse<TypeProduct>>(products.list, {
      params: { page, per_page, keyword, category_id },
    }),
  detail: (id: number) => httpApi.get<TypeDataResponse<TypeProductDetail>>(products.detail(id)),
  create: (payload: TypeProductPayload) => httpApi.post<TypeDataResponse<TypeProductDetail>>(products.list, payload),
  update: (id: number, payload: TypeProductPayload & { lock_version: number }) =>
    httpApi.put<TypeDataResponse<TypeProductDetail>>(products.detail(id), payload),
  remove: (id: number, lockVersion: number) =>
    httpApi.delete(products.detail(id), { params: { lock_version: lockVersion } }),
};

export type TypeProductApi = typeof realProductApi;

/** Set VITE_USE_API=true to use shoplite-api instead of the sample data. */
const productApi: TypeProductApi = env.VITE_USE_API ? realProductApi : mockProductApi;

export const apiGetProductList = productApi.list;
export const apiGetProductDetail = productApi.detail;
export const apiCreateProduct = productApi.create;
export const apiUpdateProduct = productApi.update;
export const apiDeleteProduct = productApi.remove;

/** Shops, hiding and the numbers on top come with phase 3. Until then only the sample data has them. */
export const HAS_MARKETPLACE = !env.VITE_USE_API;

// From phase 3 on. Until shoplite-api has them they are asked for only while HAS_MARKETPLACE is true.

/** GET /admin/products/summary */
export async function apiGetProductSummary(): Promise<TypeDataResponse<TypeProductSummary>> {
  return respondData(summarizeProducts());
}

/** POST /admin/products/{id}/hide and /unhide */
export async function apiSetProductHidden(id: number, isHidden: boolean): Promise<TypeDataResponse<TypeProduct>> {
  return respondData(setProductHidden(id, isHidden));
}
