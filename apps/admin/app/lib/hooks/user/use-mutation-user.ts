import { useMutation, useQueryClient } from '@tanstack/react-query';
import { App, type FormInstance } from 'antd';
import {
  apiCreateUser,
  apiDeleteUser,
  apiLockUser,
  apiResetUserPassword,
  apiRevokeUserSessions,
  apiSetUserRoles,
  apiUnlockUser,
  apiUpdateUser,
} from '@/api/api-user';
import { USER_FIELDS } from '@/components/form/user/constants';
import { QUERY_KEY } from '@/config/query-setting';
import { handleFormMutationError } from '@/lib/errors';
import { translate } from '@/locales/translate';
import type { TypeUser, TypeUserPayload } from '@/types/type-user';

/** Pass the form to show errors under its fields. */
export function useMutationUser(form?: FormInstance) {
  const queryClient = useQueryClient();
  const { message } = App.useApp();

  // Also after an error: a 404 or 409 means the screen is out of date. Roles show how many people hold them.
  const onSettled = () =>
    Promise.all(
      [QUERY_KEY.getUserList, QUERY_KEY.getUserDetail, QUERY_KEY.getRoleList].map((key) =>
        queryClient.invalidateQueries({ queryKey: [key] }),
      ),
    );
  const onError = (error: Error) => handleFormMutationError(form, message, error, USER_FIELDS);

  const mutationCreate = useMutation({
    mutationFn: ({ payload }: { payload: TypeUserPayload & { role_ids: number[] } }) => apiCreateUser(payload),
    onSuccess: () => {
      message.success(translate('user', 'created'));
    },
    onError,
    onSettled,
  });

  const mutationUpdate = useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: TypeUserPayload & { lock_version: number } }) =>
      apiUpdateUser(id, payload),
    onSuccess: () => {
      message.success(translate('user', 'saved'));
    },
    onError,
    onSettled,
  });

  const mutationSetRoles = useMutation({
    mutationFn: ({ user, roleIds }: { user: TypeUser; roleIds: number[] }) =>
      apiSetUserRoles(user.id, { role_ids: roleIds, lock_version: user.lock_version }),
    onSuccess: () => {
      message.success(translate('user', 'roles_saved'));
    },
    onError,
    onSettled,
  });

  const mutationLock = useMutation({
    mutationFn: ({ user, reason }: { user: TypeUser; reason: string }) => apiLockUser(user.id, reason),
    onSuccess: (_, { user }) => {
      message.success(translate('user', 'locked', { name: user.full_name }));
    },
    onError,
    onSettled,
  });

  const mutationUnlock = useMutation({
    mutationFn: (user: TypeUser) => apiUnlockUser(user.id),
    onSuccess: (_, user) => {
      message.success(translate('user', 'unlocked', { name: user.full_name }));
    },
    onError,
    onSettled,
  });

  const mutationDelete = useMutation({
    mutationFn: (user: TypeUser) => apiDeleteUser(user.id, user.lock_version),
    onSuccess: () => {
      message.success(translate('user', 'deleted'));
    },
    onError,
    onSettled,
  });

  const mutationRevokeSessions = useMutation({
    mutationFn: (user: TypeUser) => apiRevokeUserSessions(user.id),
    onSuccess: () => {
      message.success(translate('user', 'revoked'));
    },
    onError,
    onSettled,
  });

  // Says nothing when it works: the new password is shown in a dialog.
  const mutationResetPassword = useMutation({
    mutationFn: (user: TypeUser) => apiResetUserPassword(user.id),
    onError,
    onSettled,
  });

  return {
    mutationCreate,
    mutationUpdate,
    mutationSetRoles,
    mutationLock,
    mutationUnlock,
    mutationDelete,
    mutationRevokeSessions,
    mutationResetPassword,
  };
}
