import { queryOptions, useQuery } from '@tanstack/react-query';
import { apiGetShop } from '@/api/api-shop';
import { QUERY_KEY, SHOP_STALE_TIME } from '@/config/query-setting';

/** `requireSeller` reads it before the page opens, so the page need not ask again right away. */
export const shopQuery = queryOptions({
  queryKey: [QUERY_KEY.getShop],
  queryFn: ({ signal }) => apiGetShop(signal),
  staleTime: SHOP_STALE_TIME,
});

export const useShop = () => useQuery(shopQuery);
