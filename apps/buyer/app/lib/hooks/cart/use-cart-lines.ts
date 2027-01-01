import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { apiGetProductsByIds } from '@/api/api-product';
import { QUERY_KEY } from '@/config/query-setting';
import { useCartStore } from '@/lib/store/cart-store';
import type { TypeProductDetail, TypeVariant } from '@/types/type-product';

export type TypeCartLine = {
  product: TypeProductDetail;
  variant: TypeVariant;
  quantity: number;
};

/** Cart items joined with the current product data. */
export function useCartLines() {
  const items = useCartStore((state) => state.items);
  const ids = [...new Set(items.map((item) => item.product_id))].sort((a, b) => a - b);
  const query = useQuery({
    queryKey: [QUERY_KEY.getProductsByIds, ids],
    queryFn: () => apiGetProductsByIds(ids),
    placeholderData: keepPreviousData,
  });

  const lines: TypeCartLine[] = items.flatMap((item) => {
    const product = query.data?.data.find((other) => other.id === item.product_id);
    const variant = product?.variants.find((other) => other.id === item.variant_id);
    return product && variant ? [{ product, variant, quantity: item.quantity }] : [];
  });
  return { lines, isPending: query.isPending, isError: query.isError, refetch: query.refetch };
}
