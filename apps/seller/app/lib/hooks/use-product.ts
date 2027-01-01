import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  apiCreateProduct,
  apiDeleteProduct,
  apiGetCategories,
  apiGetProduct,
  apiGetProductList,
  apiGetProductSummary,
  apiGetStockOverview,
  apiSetProductPublished,
  apiUpdateProduct,
} from '@/api/api-product';
import { QUERY_KEY } from '@/config/query-setting';
import type { TypeProduct, TypeProductListParams, TypeProductPayload } from '@/types/type-product';

export const useCategories = () =>
  useQuery({ queryKey: [QUERY_KEY.getCategories], queryFn: apiGetCategories, staleTime: Infinity });

export const useProductList = (params: TypeProductListParams) =>
  useQuery({
    queryKey: [QUERY_KEY.getProductList, params],
    queryFn: () => apiGetProductList(params),
    placeholderData: keepPreviousData,
  });

export const useProductSummary = () =>
  useQuery({ queryKey: [QUERY_KEY.getProductSummary], queryFn: apiGetProductSummary });

export const useStockOverview = () =>
  useQuery({ queryKey: [QUERY_KEY.getStockOverview], queryFn: apiGetStockOverview });

export const useProduct = (id: number) =>
  useQuery({ queryKey: [QUERY_KEY.getProduct, id], queryFn: () => apiGetProduct(id) });

/** Everything that shows product data. Also refreshed after an error, which often means it is out of date. */
const PRODUCT_KEYS = [
  QUERY_KEY.getProductList,
  QUERY_KEY.getProductSummary,
  QUERY_KEY.getProduct,
  QUERY_KEY.getStockOverview,
  QUERY_KEY.getDashboard,
];

export function useProductMutations() {
  const queryClient = useQueryClient();
  const onSettled = () => Promise.all(PRODUCT_KEYS.map((key) => queryClient.invalidateQueries({ queryKey: [key] })));

  const save = useMutation({
    mutationFn: ({ editing, payload }: { editing: TypeProduct | null; payload: TypeProductPayload }) =>
      editing
        ? apiUpdateProduct(editing.id, { ...payload, lock_version: editing.lock_version })
        : apiCreateProduct(payload),
    onSettled,
  });
  const setPublished = useMutation({
    mutationFn: ({ id, published }: { id: number; published: boolean }) => apiSetProductPublished(id, published),
    onSettled,
  });
  const remove = useMutation({
    mutationFn: (product: TypeProduct) => apiDeleteProduct(product.id, product.lock_version),
    onSettled,
  });
  return { save, setPublished, remove };
}
