import { useMutation, useQueryClient } from '@tanstack/react-query';
import { App } from 'antd';
import { apiSetProductHidden } from '@/api/api-product';
import { QUERY_KEY } from '@/config/query-setting';
import { getErrorMessage } from '@/lib/errors';
import { translate } from '@/locales/translate';

export function useMutationProduct() {
  const queryClient = useQueryClient();
  const { message } = App.useApp();

  // Also after an error: a 404 means the list on screen is out of date.
  const onSettled = () =>
    Promise.all(
      [QUERY_KEY.getProductList, QUERY_KEY.getProductSummary, QUERY_KEY.getDashboard].map((key) =>
        queryClient.invalidateQueries({ queryKey: [key] }),
      ),
    );

  const mutationSetHidden = useMutation({
    mutationFn: ({ id, isHidden }: { id: number; isHidden: boolean }) => apiSetProductHidden(id, isHidden),
    onSuccess: (_, { isHidden }) => {
      message.success(translate('product', isHidden ? 'hidden' : 'unhidden'));
    },
    onError: (error) => {
      message.error(getErrorMessage(error));
    },
    onSettled,
  });

  return { mutationSetHidden };
}
