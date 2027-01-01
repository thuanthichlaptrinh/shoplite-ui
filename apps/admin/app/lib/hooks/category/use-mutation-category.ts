import { useMutation, useQueryClient } from '@tanstack/react-query';
import { App, type FormInstance } from 'antd';
import { apiCreateCategory, apiDeleteCategory, apiUpdateCategory } from '@/api/api-category';
import { CATEGORY_FIELDS } from '@/components/form/category/constants';
import { QUERY_KEY } from '@/config/query-setting';
import { getErrorMessage, handleFormMutationError } from '@/lib/errors';
import { translate } from '@/locales/translate';
import type { TypeCategory, TypeCategorySaveRequest, TypeCategoryUpdateRequest } from '@/types/type-category';

/** Pass the form to show errors under its fields. */
export function useMutationCategory(form?: FormInstance<TypeCategorySaveRequest>) {
  const queryClient = useQueryClient();
  const { message } = App.useApp();

  // Also after an error: a 404 or 409 means the list on screen is out of date.
  const onSettled = () =>
    Promise.all(
      [QUERY_KEY.getCategoryList, QUERY_KEY.getCategoryTree, QUERY_KEY.getProductList, QUERY_KEY.getDashboard].map(
        (key) => queryClient.invalidateQueries({ queryKey: [key] }),
      ),
    );
  const onError = (error: Error) => handleFormMutationError(form, message, error, CATEGORY_FIELDS);

  const mutationCreate = useMutation({
    mutationFn: ({ payload }: { payload: TypeCategorySaveRequest }) => apiCreateCategory(payload),
    onSuccess: () => {
      message.success(translate('category', 'created_success'));
    },
    onError,
    onSettled,
  });

  const mutationUpdate = useMutation({
    // The lock_version is the one the form was opened with. A refetched one would silently overwrite the change of
    // someone else.
    mutationFn: ({ id, payload }: { id: number; payload: TypeCategoryUpdateRequest }) => apiUpdateCategory(id, payload),
    onSuccess: () => {
      message.success(translate('category', 'updated_success'));
    },
    onError,
    onSettled,
  });

  const mutationDelete = useMutation({
    mutationFn: (category: TypeCategory) => apiDeleteCategory(category.id, category.lock_version),
    onSuccess: () => {
      message.success(translate('category', 'deleted_success'));
    },
    onError: (error) => {
      message.error(getErrorMessage(error));
    },
    onSettled,
  });

  return { mutationCreate, mutationUpdate, mutationDelete };
}
