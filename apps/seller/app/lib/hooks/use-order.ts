import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiChangeOrder, apiGetDashboard, apiGetOrder, apiGetOrderList, apiGetOrderSummary } from '@/api/api-order';
import { QUERY_KEY } from '@/config/query-setting';
import type { TypeOrderAction, TypeOrderListParams } from '@/types/type-order';

export const useOrderList = (params: TypeOrderListParams) =>
  useQuery({
    queryKey: [QUERY_KEY.getOrderList, params],
    queryFn: () => apiGetOrderList(params),
    placeholderData: keepPreviousData,
  });

export const useOrderSummary = () => useQuery({ queryKey: [QUERY_KEY.getOrderSummary], queryFn: apiGetOrderSummary });

export const useOrder = (id: number) =>
  useQuery({ queryKey: [QUERY_KEY.getOrder, id], queryFn: () => apiGetOrder(id) });

export const useDashboard = (days: number) =>
  useQuery({
    queryKey: [QUERY_KEY.getDashboard, days],
    queryFn: () => apiGetDashboard(days),
    placeholderData: keepPreviousData,
  });

/** Cancelling puts goods back in stock, so product data is refreshed as well. */
const AFFECTED_KEYS = [
  QUERY_KEY.getOrderList,
  QUERY_KEY.getOrderSummary,
  QUERY_KEY.getOrder,
  QUERY_KEY.getDashboard,
  QUERY_KEY.getProductList,
  QUERY_KEY.getProductSummary,
  QUERY_KEY.getProduct,
  QUERY_KEY.getStockOverview,
];

export function useChangeOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, action, reason }: { id: number; action: TypeOrderAction; reason?: string }) =>
      apiChangeOrder(id, action, reason),
    onSettled: () => Promise.all(AFFECTED_KEYS.map((key) => queryClient.invalidateQueries({ queryKey: [key] }))),
  });
}
