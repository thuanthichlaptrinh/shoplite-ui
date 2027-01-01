import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { roleApi } from '@/api/api-role';
import { QUERY_KEY } from '@/config/query-setting';
import type { TypeRole, TypeRolePayload } from '@/types/type-role';

export const useRoleList = ({ enabled = true } = {}) =>
  useQuery({ queryKey: [QUERY_KEY.getRoleList], queryFn: roleApi.list, enabled });

export const useAssignableRoles = () =>
  useQuery({ queryKey: [QUERY_KEY.getRoleList, 'assignable'], queryFn: roleApi.assignable });

/** null when a new role is being made. */
export const useRole = (id: number | null) =>
  useQuery({
    queryKey: [QUERY_KEY.getRole, id],
    queryFn: () => roleApi.detail(id!),
    enabled: id !== null,
    // The form keeps what it was opened with, so an old copy from the cache must not be shown first.
    gcTime: 0,
  });

export const usePermissionGroups = () =>
  useQuery({ queryKey: [QUERY_KEY.getPermissions], queryFn: roleApi.permissions, staleTime: Infinity });

export function useRoleMutations() {
  const queryClient = useQueryClient();
  const onSettled = () =>
    Promise.all(
      [QUERY_KEY.getRoleList, QUERY_KEY.getUserList, QUERY_KEY.getUser].map((key) =>
        queryClient.invalidateQueries({ queryKey: [key] }),
      ),
    );

  return {
    save: useMutation({
      mutationFn: ({ editing, code, payload }: { editing: TypeRole | null; code: string; payload: TypeRolePayload }) =>
        editing
          ? roleApi.update(editing.id, { ...payload, lock_version: editing.lock_version })
          : roleApi.create({ ...payload, code }),
      onSettled,
    }),
    remove: useMutation({ mutationFn: (role: TypeRole) => roleApi.remove(role.id, role.lock_version), onSettled }),
  };
}
