import { useQuery } from '@tanstack/react-query';
import { apiGetUserDetail } from '@/api/api-user';
import { QUERY_KEY } from '@/config/query-setting';

export const useUserDetail = (id: number) =>
  useQuery({ queryKey: [QUERY_KEY.getUserDetail, id], queryFn: ({ signal }) => apiGetUserDetail(id, signal) });
