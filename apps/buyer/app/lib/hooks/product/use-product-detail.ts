import { useQuery } from '@tanstack/react-query';
import { apiGetProductDetail } from '@/api/api-product';
import { QUERY_KEY } from '@/config/query-setting';

export const useProductDetail = (id: number) =>
  useQuery({ queryKey: [QUERY_KEY.getProductDetail, id], queryFn: ({ signal }) => apiGetProductDetail(id, signal) });
