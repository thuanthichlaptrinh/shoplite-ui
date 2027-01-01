import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { apiGetCategoryList } from '@/api/api-category';
import { QUERY_KEY } from '@/config/query-setting';
import type { TypeCategoryListParams } from '@/types/type-category';

export function useCategoryList(params: TypeCategoryListParams) {
  return useQuery({
    queryKey: [QUERY_KEY.getCategoryList, params],
    queryFn: ({ signal }) => apiGetCategoryList(params, signal),
    placeholderData: keepPreviousData,
  });
}
