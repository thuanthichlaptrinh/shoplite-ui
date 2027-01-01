import { useMutation, useQueryClient } from '@tanstack/react-query';
import { App, type FormInstance } from 'antd';
import { apiCreateRole, apiDeleteRole, apiUpdateRole } from '@/api/api-role';
import { ROLE_FIELDS } from '@/components/form/role/constants';
import { QUERY_KEY } from '@/config/query-setting';
import { getErrorMessage, handleFormMutationError } from '@/lib/errors';
import { translate } from '@/locales/translate';
import type { TypeRole, TypeRolePayload } from '@/types/type-role';

/** Pass the form to show errors under its fields. */
export function useMutationRole(form?: FormInstance) {
  const queryClient = useQueryClient();
  const { message } = App.useApp();

  // People show their roles, and what those allow.
  const onSettled = () =>
    Promise.all(
      [QUERY_KEY.getRoleList, QUERY_KEY.getUserList, QUERY_KEY.getUserDetail].map((key) =>
        queryClient.invalidateQueries({ queryKey: [key] }),
      ),
    );
  const onError = (error: Error) => handleFormMutationError(form, message, error, ROLE_FIELDS);

  const mutationCreate = useMutation({
    mutationFn: ({ payload }: { payload: TypeRolePayload & { code: string } }) => apiCreateRole(payload),
    onSuccess: () => {
      message.success(translate('role', 'created'));
    },
    onError,
    onSettled,
  });

  const mutationUpdate = useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: TypeRolePayload & { lock_version: number } }) =>
      apiUpdateRole(id, payload),
    onSuccess: () => {
      message.success(translate('role', 'saved'));
    },
    onError,
    onSettled,
  });

  const mutationDelete = useMutation({
    mutationFn: (role: TypeRole) => apiDeleteRole(role.id, role.lock_version),
    onSuccess: () => {
      message.success(translate('role', 'deleted'));
    },
    onError: (error) => {
      message.error(getErrorMessage(error));
    },
    onSettled,
  });

  return { mutationCreate, mutationUpdate, mutationDelete };
}
