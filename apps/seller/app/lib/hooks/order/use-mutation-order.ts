import { useMutation, useQueryClient } from '@tanstack/react-query';
import { App } from 'antd';
import { apiChangeOrder } from '@/api/api-order';
import { QUERY_KEY } from '@/config/query-setting';
import { getErrorMessage } from '@/lib/errors';
import { translate } from '@/locales/translate';
import type { TypeOrder, TypeOrderAction } from '@/types/type-order';

/** Cancelling puts goods back in stock, so product data is refreshed as well. */
const AFFECTED_KEYS = [
  QUERY_KEY.getOrderList,
  QUERY_KEY.getOrderSummary,
  QUERY_KEY.getOrderDetail,
  QUERY_KEY.getDashboard,
  QUERY_KEY.getProductList,
  QUERY_KEY.getProductSummary,
  QUERY_KEY.getProductDetail,
  QUERY_KEY.getStockOverview,
];

export function useMutationOrder() {
  const queryClient = useQueryClient();
  const { message } = App.useApp();

  const mutationChange = useMutation({
    mutationFn: ({ order, action, reason }: { order: TypeOrder; action: TypeOrderAction; reason?: string }) =>
      apiChangeOrder(order.id, action, reason),
    onSuccess: (_, { order, action }) => {
      message.success(translate('order', `done_${action}`, { code: order.code }));
    },
    onError: (error) => {
      message.error(getErrorMessage(error));
    },
    onSettled: () => Promise.all(AFFECTED_KEYS.map((key) => queryClient.invalidateQueries({ queryKey: [key] }))),
  });

  return { mutationChange };
}
