import { useQuery } from '@tanstack/react-query';
import { apiGetOrderSummary } from '@/api/api-order';
import { QUERY_KEY } from '@/config/query-setting';

export const useOrderSummary = () => useQuery({ queryKey: [QUERY_KEY.getOrderSummary], queryFn: apiGetOrderSummary });
