import { useMutation, useQueryClient } from '@tanstack/react-query';
import { App } from 'antd';
import { apiSetShopStatus } from '@/api/api-shop';
import { QUERY_KEY } from '@/config/query-setting';
import { getErrorMessage } from '@/lib/errors';
import { translate } from '@/locales/translate';
import type { TypeShop, TypeShopStatus } from '@/types/type-shop';

export function useMutationShop() {
  const queryClient = useQueryClient();
  const { message } = App.useApp();

  // Also after an error, which often means the screen is out of date.
  const onSettled = () =>
    Promise.all(
      [QUERY_KEY.getShopList, QUERY_KEY.getShopSummary, QUERY_KEY.getDashboard].map((key) =>
        queryClient.invalidateQueries({ queryKey: [key] }),
      ),
    );
  const onError = (error: Error) => {
    message.error(getErrorMessage(error));
  };

  const mutationSetStatus = useMutation({
    mutationFn: ({ shop, status }: { shop: TypeShop; status: TypeShopStatus }) => apiSetShopStatus(shop.id, status),
    onSuccess: (_, { shop, status }) => {
      message.success(translate('shop', status === 'ACTIVE' ? 'activated' : 'suspended', { name: shop.name }));
    },
    onError,
    onSettled,
  });

  return { mutationSetStatus };
}
