import { useQuery } from '@tanstack/react-query';
import { apiGetShopList } from '@/api/api-shop';
import { MAX_PER_PAGE, QUERY_KEY } from '@/config/query-setting';

/** Choices of the shop filter on the product list. */
export const useShopNames = ({ enabled }: { enabled: boolean }) =>
  useQuery({
    queryKey: [QUERY_KEY.getShopNames],
    queryFn: ({ signal }) => apiGetShopList({ page: 1, per_page: MAX_PER_PAGE, sort: 'name' }, signal),
    enabled,
  });
