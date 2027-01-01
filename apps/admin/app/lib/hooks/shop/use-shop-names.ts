import { useQuery } from '@tanstack/react-query';
import { apiGetShopNames } from '@/api/api-shop';
import { QUERY_KEY } from '@/config/query-setting';

export const useShopNames = ({ enabled = true } = {}) =>
  useQuery({ queryKey: [QUERY_KEY.getShopNames], queryFn: apiGetShopNames, enabled });
