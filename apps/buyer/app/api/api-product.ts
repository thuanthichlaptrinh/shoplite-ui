import { respondData, type TypeDataResponse, type TypePaginatedResponse } from '@repo/shared';
import { findCategoryImage } from '@/api/category-image';
import { httpApi } from '@/api/http-api';
import { API_ENDPOINT } from '@/config/api-endpoint';
import { USE_API } from '@/config/env';
import { mockCatalogApi } from '@/mocks/catalog';
import type { TypeCategory, TypeProductDetail, TypeProductListParams, TypeProductSummary } from '@/types/type-product';

/** The pictures are added here, see category-image.ts. */
const withImage = (category: TypeCategory): TypeCategory => ({
  ...category,
  image_url: category.image_url ?? findCategoryImage(category.slug),
  children: category.children.map(withImage),
});

const realCatalogApi = {
  categories: async (): Promise<TypeDataResponse<TypeCategory[]>> => {
    const { data } = await httpApi.get<TypeDataResponse<TypeCategory[]>>(API_ENDPOINT.categories);
    return respondData(data.map(withImage));
  },
  products: (params: TypeProductListParams) =>
    httpApi.get<TypePaginatedResponse<TypeProductSummary>>(API_ENDPOINT.products, { params }),
};

export type TypeCatalogApi = typeof realCatalogApi;

/** Set VITE_USE_API=true to use shoplite-api instead of the sample data. */
const catalogApi: TypeCatalogApi = USE_API ? realCatalogApi : mockCatalogApi;

export const apiGetCategories = catalogApi.categories;
export const apiGetProductList = catalogApi.products;

/** GET /buyer/products/{id}, from phase 3. Until then FEATURES.productDetail keeps the page from asking. */
export async function apiGetProductDetail(id: number): Promise<TypeDataResponse<TypeProductDetail>> {
  return mockCatalogApi.detail(id);
}

/**
 * Replaced in phase 4 by GET /buyer/cart. With the real API there is nothing to put in the cart yet, and what sample
 * data left behind must not be mixed with real products.
 */
export async function apiGetProductsByIds(ids: number[]): Promise<TypeDataResponse<TypeProductDetail[]>> {
  return USE_API ? respondData([]) : mockCatalogApi.byIds(ids);
}
