import { useQuery } from '@tanstack/react-query';
import { apiGetStockOverview } from '@/api/api-product';
import { QUERY_KEY } from '@/config/query-setting';

export const useStockOverview = () =>
  useQuery({ queryKey: [QUERY_KEY.getStockOverview], queryFn: apiGetStockOverview });
