import type { TypeDataResponse } from '@repo/shared';
import { httpApi } from '@/api/http-api';
import { API_ENDPOINT } from '@/config/api-endpoint';
import { mockRoleApi } from '@/mocks/identity';
import { env } from '@/schema/env';
import type { TypePermissionGroup, TypeRole, TypeRolePayload } from '@/types/type-role';

const { roles, permissions } = API_ENDPOINT;

const realRoleApi = {
  list: () => httpApi.get<TypeDataResponse<TypeRole[]>>(roles.list),
  /** Only the roles that the signed-in person may give to somebody. */
  assignable: () => httpApi.get<TypeDataResponse<TypeRole[]>>(roles.assignable),
  detail: (id: number) => httpApi.get<TypeDataResponse<TypeRole>>(roles.detail(id)),
  create: (payload: TypeRolePayload & { code: string }) =>
    httpApi.post<TypeDataResponse<TypeRole>>(roles.list, payload),
  update: (id: number, payload: TypeRolePayload & { lock_version: number }) =>
    httpApi.put<TypeDataResponse<TypeRole>>(roles.detail(id), payload),
  remove: (id: number, lockVersion: number) =>
    httpApi.delete(roles.detail(id), { params: { lock_version: lockVersion } }),
  permissions: () => httpApi.get<TypeDataResponse<TypePermissionGroup[]>>(permissions),
};

export type TypeRoleApi = typeof realRoleApi;

/** Set VITE_USE_API=true to use shoplite-api instead of the sample data. */
export const roleApi: TypeRoleApi = env.VITE_USE_API ? realRoleApi : mockRoleApi;
