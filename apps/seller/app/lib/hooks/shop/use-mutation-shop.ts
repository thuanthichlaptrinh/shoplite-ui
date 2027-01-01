import { useMutation, useQueryClient } from '@tanstack/react-query';
import { App, type FormInstance } from 'antd';
import { apiOpenShop, apiUpdateShop } from '@/api/api-shop';
import { SHOP_FIELDS } from '@/components/shop/constants';
import { QUERY_KEY } from '@/config/query-setting';
import { handleFormMutationError } from '@/lib/errors';
import { translate } from '@/locales/translate';
import type { TypeShopSaveRequest, TypeShopUpdateRequest } from '@/types/type-shop';

/** Errors show under the fields of the form. */
export function useMutationShop(form: FormInstance) {
  const queryClient = useQueryClient();
  const { message } = App.useApp();

  const onSettled = () => queryClient.invalidateQueries({ queryKey: [QUERY_KEY.getShop] });
  const onError = (error: Error) => handleFormMutationError(form, message, error, SHOP_FIELDS);

  const mutationCreate = useMutation({
    mutationFn: ({ payload }: { payload: TypeShopSaveRequest }) => apiOpenShop(payload),
    onSuccess: () => {
      message.success(translate('shop', 'opened'));
    },
    onError,
    onSettled,
  });

  const mutationUpdate = useMutation({
    mutationFn: ({ payload }: { payload: TypeShopUpdateRequest }) => apiUpdateShop(payload),
    onSuccess: () => {
      message.success(translate('shop', 'saved'));
    },
    onError,
    onSettled,
  });

  return { mutationCreate, mutationUpdate };
}
