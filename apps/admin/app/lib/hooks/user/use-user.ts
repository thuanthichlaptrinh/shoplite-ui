import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { userApi } from '@/api/api-user';
import { QUERY_KEY } from '@/config/query-setting';
import type { TypeUser, TypeUserListParams, TypeUserPayload } from '@/types/type-user';

export const useUserList = (params: TypeUserListParams) =>
  useQuery({
    queryKey: [QUERY_KEY.getUserList, params],
    queryFn: () => userApi.list(params),
    placeholderData: keepPreviousData,
  });

export const useUser = (id: number) =>
  useQuery({ queryKey: [QUERY_KEY.getUser, id], queryFn: () => userApi.detail(id) });

export function useUserMutations() {
  const queryClient = useQueryClient();
  // Also after an error: a 404 or 409 means the screen is out of date. Roles show how many people hold them.
  const onSettled = () =>
    Promise.all(
      [QUERY_KEY.getUserList, QUERY_KEY.getUser, QUERY_KEY.getRoleList].map((key) =>
        queryClient.invalidateQueries({ queryKey: [key] }),
      ),
    );

  return {
    create: useMutation({ mutationFn: userApi.create, onSettled }),
    // `user` is the record the form was opened with: its lock_version must be sent, not a refetched one.
    update: useMutation({
      mutationFn: ({ user, payload }: { user: TypeUser; payload: TypeUserPayload }) =>
        userApi.update(user.id, { ...payload, lock_version: user.lock_version }),
      onSettled,
    }),
    setRoles: useMutation({
      mutationFn: ({ user, roleIds }: { user: TypeUser; roleIds: number[] }) =>
        userApi.setRoles(user.id, { role_ids: roleIds, lock_version: user.lock_version }),
      onSettled,
    }),
    lock: useMutation({
      mutationFn: ({ user, reason }: { user: TypeUser; reason: string }) => userApi.lock(user.id, reason),
      onSettled,
    }),
    unlock: useMutation({ mutationFn: (user: TypeUser) => userApi.unlock(user.id), onSettled }),
    remove: useMutation({ mutationFn: (user: TypeUser) => userApi.remove(user.id, user.lock_version), onSettled }),
    resetPassword: useMutation({ mutationFn: (user: TypeUser) => userApi.resetPassword(user.id), onSettled }),
    revokeSessions: useMutation({ mutationFn: (user: TypeUser) => userApi.revokeSessions(user.id), onSettled }),
  };
}
