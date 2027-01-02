import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { apiGetShopList } from '@/api/api-shop';
import { QUERY_KEY } from '@/config/query-setting';
import type { TypeShopListParams } from '@/types/type-shop';

export const useShopList = (params: TypeShopListParams) =>
  useQuery({
    queryKey: [QUERY_KEY.getShopList, params],
    queryFn: ({ signal }) => apiGetShopList(params, signal),
    placeholderData: keepPreviousData,
  });
