import { useQuery } from '@tanstack/react-query';
import { apiGetProductSummary } from '@/api/api-product';
import { QUERY_KEY } from '@/config/query-setting';

export const useProductSummary = () =>
  useQuery({ queryKey: [QUERY_KEY.getProductSummary], queryFn: ({ signal }) => apiGetProductSummary(signal) });
