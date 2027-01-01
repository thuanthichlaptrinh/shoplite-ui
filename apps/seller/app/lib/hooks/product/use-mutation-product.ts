import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiCreateProduct, apiDeleteProduct, apiSetProductPublished, apiUpdateProduct } from '@/api/api-product';
import { QUERY_KEY } from '@/config/query-setting';
import type { TypeProduct, TypeProductSaveRequest } from '@/types/type-product';

/** Everything that shows product data. Also refreshed after an error, which often means it is out of date. */
const PRODUCT_KEYS = [
  QUERY_KEY.getProductList,
  QUERY_KEY.getProductSummary,
  QUERY_KEY.getProductDetail,
  QUERY_KEY.getStockOverview,
  QUERY_KEY.getDashboard,
];

/** Says nothing by itself: saving and publishing in one go is a single event for the seller. */
export function useMutationProduct() {
  const queryClient = useQueryClient();
  const onSettled = () => Promise.all(PRODUCT_KEYS.map((key) => queryClient.invalidateQueries({ queryKey: [key] })));

  const mutationSave = useMutation({
    mutationFn: ({ editing, payload }: { editing: TypeProduct | null; payload: TypeProductSaveRequest }) =>
      editing
        ? apiUpdateProduct(editing.id, { ...payload, lock_version: editing.lock_version })
        : apiCreateProduct(payload),
    onSettled,
  });
  const mutationSetPublished = useMutation({
    mutationFn: ({ id, published }: { id: number; published: boolean }) => apiSetProductPublished(id, published),
    onSettled,
  });
  const mutationDelete = useMutation({
    mutationFn: (product: TypeProduct) => apiDeleteProduct(product.id, product.lock_version),
    onSettled,
  });
  return { mutationSave, mutationSetPublished, mutationDelete };
}
