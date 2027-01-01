import { useQuery } from '@tanstack/react-query';
import { apiGetRoleDetail } from '@/api/api-role';
import { QUERY_KEY } from '@/config/query-setting';

/** null when a new role is being made. */
export const useRoleDetail = (id: number | null) =>
  useQuery({
    queryKey: [QUERY_KEY.getRoleDetail, id],
    queryFn: ({ signal }) => apiGetRoleDetail(id!, signal),
    enabled: id !== null,
    // The form keeps what it was opened with, so an old copy from the cache must not be shown first.
    gcTime: 0,
  });
