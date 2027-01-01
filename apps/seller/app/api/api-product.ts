import { respondData } from '@repo/shared';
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
  TypeCategoryListResponse,
  TypeProductDetailResponse,
  TypeProductListParams,
  TypeProductListResponse,
  TypeProductSaveRequest,
  TypeProductSummaryResponse,
  TypeProductUpdateRequest,
  TypeStockOverviewResponse,
  TypeUploadResponse,
} from '@/types/type-product';

/** GET /buyer/categories */
export async function apiGetCategories(): Promise<TypeCategoryListResponse> {
  return respondData(listCategories());
}

/** GET /seller/products */
export async function apiGetProductList(params: TypeProductListParams): Promise<TypeProductListResponse> {
  return listProducts(params);
}

/** GET /seller/products/summary */
export async function apiGetProductSummary(): Promise<TypeProductSummaryResponse> {
  return respondData(countProducts());
}

/** GET /seller/products/stock-overview */
export async function apiGetStockOverview(): Promise<TypeStockOverviewResponse> {
  return respondData(stockOverview());
}

/** GET /seller/products/{id} */
export async function apiGetProductDetail(id: number): Promise<TypeProductDetailResponse> {
  return respondData(findProduct(id));
}

/** POST /seller/products. Always creates a draft. */
export async function apiCreateProduct(payload: TypeProductSaveRequest): Promise<TypeProductDetailResponse> {
  return respondData(createProduct(payload));
}

/** PUT /seller/products/{id} */
export async function apiUpdateProduct(
  id: number,
  { lock_version, ...payload }: TypeProductUpdateRequest,
): Promise<TypeProductDetailResponse> {
  return respondData(updateProduct(id, payload, lock_version));
}

/** POST /seller/products/{id}/publish and /unpublish */
export async function apiSetProductPublished(id: number, published: boolean): Promise<TypeProductDetailResponse> {
  return respondData(setPublished(id, published));
}

/** DELETE /seller/products/{id} */
export async function apiDeleteProduct(id: number, lockVersion: number): Promise<void> {
  deleteProduct(id, lockVersion);
}

/** POST /seller/uploads */
export async function apiUploadImage(file: File): Promise<TypeUploadResponse> {
  return respondData({ url: URL.createObjectURL(file) });
}
