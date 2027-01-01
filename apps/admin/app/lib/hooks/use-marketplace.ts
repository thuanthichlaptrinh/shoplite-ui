import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  apiGetDashboard,
  apiGetProductFilters,
  apiGetProductList,
  apiGetProductSummary,
  apiGetShopList,
  apiGetShopSummary,
  apiSetProductHidden,
  apiSetShopStatus,
} from '@/api/api-marketplace';
import { QUERY_KEY } from '@/config/query-setting';
import type { TypeProductListParams } from '@/types/type-product';
import type { TypeShopListParams, TypeShopStatus } from '@/types/type-shop';

export const useDashboard = (days: number) =>
  useQuery({
    queryKey: [QUERY_KEY.getDashboard, days],
    queryFn: () => apiGetDashboard(days),
    placeholderData: keepPreviousData,
  });

export const useShopList = (params: TypeShopListParams) =>
  useQuery({
    queryKey: [QUERY_KEY.getShopList, params],
    queryFn: () => apiGetShopList(params),
    placeholderData: keepPreviousData,
  });

export const useShopSummary = () => useQuery({ queryKey: [QUERY_KEY.getShopSummary], queryFn: apiGetShopSummary });

export const useProductList = (params: TypeProductListParams) =>
  useQuery({
    queryKey: [QUERY_KEY.getProductList, params],
    queryFn: () => apiGetProductList(params),
    placeholderData: keepPreviousData,
  });

export const useProductSummary = () =>
  useQuery({ queryKey: [QUERY_KEY.getProductSummary], queryFn: apiGetProductSummary });

export const useProductFilters = () =>
  useQuery({ queryKey: [QUERY_KEY.getProductFilters], queryFn: apiGetProductFilters });

/** Also refreshed after an error, which often means the screen is out of date. */
function useRefresh(keys: string[]) {
  const queryClient = useQueryClient();
  return () => Promise.all(keys.map((key) => queryClient.invalidateQueries({ queryKey: [key] })));
}

export function useSetShopStatus() {
  const onSettled = useRefresh([QUERY_KEY.getShopList, QUERY_KEY.getShopSummary, QUERY_KEY.getDashboard]);
  return useMutation({
    mutationFn: ({ id, status }: { id: number; status: TypeShopStatus }) => apiSetShopStatus(id, status),
    onSettled,
  });
}

export function useSetProductHidden() {
  const onSettled = useRefresh([QUERY_KEY.getProductList, QUERY_KEY.getProductSummary, QUERY_KEY.getDashboard]);
  return useMutation({
    mutationFn: ({ id, isHidden }: { id: number; isHidden: boolean }) => apiSetProductHidden(id, isHidden),
    onSettled,
  });
}
