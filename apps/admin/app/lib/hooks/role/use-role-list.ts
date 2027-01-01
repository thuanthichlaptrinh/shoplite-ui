import { useQuery } from '@tanstack/react-query';
import { apiGetRoleList } from '@/api/api-role';
import { QUERY_KEY } from '@/config/query-setting';

export const useRoleList = ({ enabled = true } = {}) =>
  useQuery({ queryKey: [QUERY_KEY.getRoleList], queryFn: ({ signal }) => apiGetRoleList(signal), enabled });
