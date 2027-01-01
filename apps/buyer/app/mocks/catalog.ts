import { ApiError } from '@repo/api';
import { respondData, type TypeDataResponse } from '@repo/shared';
import type { TypeCatalogApi } from '@/api/api-product';
import { listCategories, MOCK_PRODUCTS } from '@/mocks/products';
import { queryProducts } from '@/mocks/query-products';
import type { TypeProductDetail } from '@/types/type-product';

type MockCatalogApi = TypeCatalogApi & {
  detail: (id: number) => Promise<TypeDataResponse<TypeProductDetail>>;
  byIds: (ids: number[]) => Promise<TypeDataResponse<TypeProductDetail[]>>;
};

export const mockCatalogApi: MockCatalogApi = {
  async categories() {
    return respondData(listCategories());
  },
  async products(params) {
    return queryProducts(MOCK_PRODUCTS, params);
  },
  async detail(id) {
    const product = MOCK_PRODUCTS.find((item) => item.id === id);
    if (!product) {
      throw new ApiError(404, 'NOT_FOUND');
    }
    return respondData(product);
  },
  async byIds(ids) {
    return respondData(MOCK_PRODUCTS.filter((product) => ids.includes(product.id)));
  },
};
