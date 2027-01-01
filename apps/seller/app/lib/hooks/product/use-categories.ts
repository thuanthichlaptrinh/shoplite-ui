import { useQuery } from '@tanstack/react-query';
import { apiGetCategories } from '@/api/api-product';
import { QUERY_KEY } from '@/config/query-setting';

export const useCategories = () =>
  useQuery({ queryKey: [QUERY_KEY.getCategories], queryFn: apiGetCategories, staleTime: Infinity });
