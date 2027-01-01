import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { apiGetCategories, apiGetProductDetail, apiGetProductList } from '@/api/api-product';
import { QUERY_KEY } from '@/config/query-setting';
import type { TypeProductListParams } from '@/types/type-product';

export function useCategories() {
  return useQuery({ queryKey: [QUERY_KEY.getCategories], queryFn: apiGetCategories });
}

export function useProductList(params: TypeProductListParams) {
  return useQuery({
    queryKey: [QUERY_KEY.getProductList, params],
    queryFn: () => apiGetProductList(params),
    placeholderData: keepPreviousData,
  });
}

export function useProductDetail(id: number) {
  return useQuery({ queryKey: [QUERY_KEY.getProductDetail, id], queryFn: () => apiGetProductDetail(id) });
}
