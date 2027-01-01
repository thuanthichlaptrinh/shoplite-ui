import { useQuery } from '@tanstack/react-query';
import { apiGetPermissionGroups } from '@/api/api-role';
import { QUERY_KEY } from '@/config/query-setting';

export const usePermissionGroups = () =>
  useQuery({
    queryKey: [QUERY_KEY.getPermissions],
    queryFn: ({ signal }) => apiGetPermissionGroups(signal),
    staleTime: Infinity,
  });
