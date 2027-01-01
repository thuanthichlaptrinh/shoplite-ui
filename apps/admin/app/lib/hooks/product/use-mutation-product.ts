import { useMutation, useQueryClient } from '@tanstack/react-query';
import { App, type FormInstance } from 'antd';
import {
  apiCreateProduct,
  apiDeleteProduct,
  apiGetProductDetail,
  apiSetProductHidden,
  apiUpdateProduct,
} from '@/api/api-product';
import { PRODUCT_FIELDS } from '@/components/form/product/constants';
import { QUERY_KEY } from '@/config/query-setting';
import { getErrorMessage, handleFormMutationError } from '@/lib/errors';
import { translate } from '@/locales/translate';
import type { TypeProduct, TypeProductSaveRequest, TypeProductUpdateRequest } from '@/types/type-product';

/** Pass the form to show errors under its fields. */
export function useMutationProduct(form?: FormInstance<TypeProductSaveRequest>) {
  const queryClient = useQueryClient();
  const { message } = App.useApp();

  // Also after an error: a 404 or 409 means the list on screen is out of date.
  const onSettled = () =>
    Promise.all(
      [QUERY_KEY.getProductList, QUERY_KEY.getProductSummary, QUERY_KEY.getDashboard].map((key) =>
        queryClient.invalidateQueries({ queryKey: [key] }),
      ),
    );
  const onError = (error: Error) => handleFormMutationError(form, message, error, PRODUCT_FIELDS);

  /** The list leaves the description out, and the form must start from the newest lock_version. */
  const mutationLoad = useMutation({
    mutationFn: (product: TypeProduct) => apiGetProductDetail(product.id),
    onError: (error) => {
      message.error(getErrorMessage(error));
      void onSettled();
    },
  });

  const mutationCreate = useMutation({
    mutationFn: ({ payload }: { payload: TypeProductSaveRequest }) => apiCreateProduct(payload),
    onSuccess: () => {
      message.success(translate('product', 'created_success'));
    },
    onError,
    onSettled,
  });

  const mutationUpdate = useMutation({
    // The lock_version is the one the form was opened with. A refetched one would silently overwrite the change of
    // someone else.
    mutationFn: ({ id, payload }: { id: number; payload: TypeProductUpdateRequest }) => apiUpdateProduct(id, payload),
    onSuccess: () => {
      message.success(translate('product', 'updated_success'));
    },
    onError,
    onSettled,
  });

  const mutationDelete = useMutation({
    mutationFn: (product: TypeProduct) => apiDeleteProduct(product.id, product.lock_version),
    onSuccess: () => {
      message.success(translate('product', 'deleted_success'));
    },
    onError: (error) => {
      message.error(getErrorMessage(error));
    },
    onSettled,
  });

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

  return { mutationLoad, mutationSetHidden, mutationCreate, mutationUpdate, mutationDelete };
}
