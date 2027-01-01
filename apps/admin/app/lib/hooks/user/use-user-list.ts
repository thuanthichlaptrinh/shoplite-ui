import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { apiGetUserList } from '@/api/api-user';
import { QUERY_KEY } from '@/config/query-setting';
import type { TypeUserListParams } from '@/types/type-user';

export const useUserList = (params: TypeUserListParams) =>
  useQuery({
    queryKey: [QUERY_KEY.getUserList, params],
    queryFn: ({ signal }) => apiGetUserList(params, signal),
    placeholderData: keepPreviousData,
  });
