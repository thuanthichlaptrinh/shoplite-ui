import { respondData, type TypeDataResponse, type TypePaginatedResponse } from '@repo/shared';
import { listCategories } from '@/mocks/db';
import {
  countProducts,
  createProduct,
  deleteProduct,
  findProduct,
  listProducts,
  setPublished,
  stockOverview,
  updateProduct,
} from '@/mocks/products';
import type {
  TypeCategory,
  TypeProduct,
  TypeProductListParams,
  TypeProductPayload,
  TypeProductTab,
  TypeStockOverview,
} from '@/types/type-product';

/** GET /buyer/categories */
export async function apiGetCategories(): Promise<TypeDataResponse<TypeCategory[]>> {
  return respondData(listCategories());
}

/** GET /seller/products */
export async function apiGetProductList(params: TypeProductListParams): Promise<TypePaginatedResponse<TypeProduct>> {
  return listProducts(params);
}

/** GET /seller/products/summary */
export async function apiGetProductSummary(): Promise<TypeDataResponse<Record<TypeProductTab, number>>> {
  return respondData(countProducts());
}

/** GET /seller/products/stock-overview */
export async function apiGetStockOverview(): Promise<TypeDataResponse<TypeStockOverview>> {
  return respondData(stockOverview());
}

/** GET /seller/products/{id} */
export async function apiGetProductDetail(id: number): Promise<TypeDataResponse<TypeProduct>> {
  return respondData(findProduct(id));
}

/** POST /seller/products. Always creates a draft. */
export async function apiCreateProduct(payload: TypeProductPayload): Promise<TypeDataResponse<TypeProduct>> {
  return respondData(createProduct(payload));
}

/** PUT /seller/products/{id} */
export async function apiUpdateProduct(
  id: number,
  { lock_version, ...payload }: TypeProductPayload & { lock_version: number },
): Promise<TypeDataResponse<TypeProduct>> {
  return respondData(updateProduct(id, payload, lock_version));
}

/** POST /seller/products/{id}/publish and /unpublish */
export async function apiSetProductPublished(id: number, published: boolean): Promise<TypeDataResponse<TypeProduct>> {
  return respondData(setPublished(id, published));
}

/** DELETE /seller/products/{id} */
export async function apiDeleteProduct(id: number, lockVersion: number): Promise<void> {
  deleteProduct(id, lockVersion);
}

/** POST /seller/uploads */
export async function apiUploadImage(file: File): Promise<TypeDataResponse<{ url: string }>> {
  return respondData({ url: URL.createObjectURL(file) });
}
