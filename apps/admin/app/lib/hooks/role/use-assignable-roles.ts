import { useQuery } from '@tanstack/react-query';
import { apiGetAssignableRoles } from '@/api/api-role';
import { QUERY_KEY } from '@/config/query-setting';

export const useAssignableRoles = () =>
  useQuery({ queryKey: [QUERY_KEY.getRoleList, 'assignable'], queryFn: ({ signal }) => apiGetAssignableRoles(signal) });
