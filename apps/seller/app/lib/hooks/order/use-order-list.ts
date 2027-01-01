import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { apiGetOrderList } from '@/api/api-order';
import { QUERY_KEY } from '@/config/query-setting';
import type { TypeOrderListParams } from '@/types/type-order';

export const useOrderList = (params: TypeOrderListParams) =>
  useQuery({
    queryKey: [QUERY_KEY.getOrderList, params],
    queryFn: () => apiGetOrderList(params),
    placeholderData: keepPreviousData,
  });
