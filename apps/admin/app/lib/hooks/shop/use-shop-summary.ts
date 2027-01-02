import { useQuery } from '@tanstack/react-query';
import { apiGetShopSummary } from '@/api/api-shop';
import { QUERY_KEY } from '@/config/query-setting';

export const useShopSummary = () =>
  useQuery({ queryKey: [QUERY_KEY.getShopSummary], queryFn: ({ signal }) => apiGetShopSummary(signal) });
