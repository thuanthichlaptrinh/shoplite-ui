import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { apiGetProductList } from '@/api/api-product';
import { QUERY_KEY } from '@/config/query-setting';
import type { TypeProductListParams } from '@/types/type-product';

export const useProductList = (params: TypeProductListParams) =>
  useQuery({
    queryKey: [QUERY_KEY.getProductList, params],
    queryFn: ({ signal }) => apiGetProductList(params, signal),
    placeholderData: keepPreviousData,
  });
