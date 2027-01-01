import { useQuery } from '@tanstack/react-query';
import { apiGetCategoryTree } from '@/api/api-category';
import { QUERY_KEY } from '@/config/query-setting';

export const useCategoryTree = () =>
  useQuery({ queryKey: [QUERY_KEY.getCategoryTree], queryFn: ({ signal }) => apiGetCategoryTree(signal) });
