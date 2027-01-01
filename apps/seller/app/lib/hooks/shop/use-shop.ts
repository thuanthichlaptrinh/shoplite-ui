import { useQuery } from '@tanstack/react-query';
import { apiGetShop } from '@/api/api-shop';
import { QUERY_KEY } from '@/config/query-setting';

export const useShop = () => useQuery({ queryKey: [QUERY_KEY.getShop], queryFn: apiGetShop });
