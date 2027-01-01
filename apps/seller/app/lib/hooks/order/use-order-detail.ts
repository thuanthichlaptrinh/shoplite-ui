import { useQuery } from '@tanstack/react-query';
import { apiGetOrderDetail } from '@/api/api-order';
import { QUERY_KEY } from '@/config/query-setting';

export const useOrderDetail = (id: number) =>
  useQuery({ queryKey: [QUERY_KEY.getOrderDetail, id], queryFn: () => apiGetOrderDetail(id) });
