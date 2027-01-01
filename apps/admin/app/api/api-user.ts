import type { TypeDataResponse, TypePaginatedResponse } from '@repo/shared';
import { httpApi } from '@/api/http-api';
import { API_ENDPOINT } from '@/config/api-endpoint';
import { mockUserApi } from '@/mocks/identity';
import { env } from '@/schema/env';
import type { TypeUser, TypeUserDetail, TypeUserListParams, TypeUserPayload } from '@/types/type-user';

const { users } = API_ENDPOINT;

const realUserApi = {
  list: (params: TypeUserListParams) => httpApi.get<TypePaginatedResponse<TypeUser>>(users.list, { params }),
  detail: (id: number) => httpApi.get<TypeDataResponse<TypeUserDetail>>(users.detail(id)),
  /** The password can be read this once only. */
  create: (payload: TypeUserPayload & { role_ids: number[] }) =>
    httpApi.post<TypeDataResponse<TypeUser & { temporary_password: string }>>(users.list, payload),
  update: (id: number, payload: TypeUserPayload & { lock_version: number }) =>
    httpApi.put<TypeDataResponse<TypeUser>>(users.detail(id), payload),
  remove: (id: number, lockVersion: number) =>
    httpApi.delete(users.detail(id), { params: { lock_version: lockVersion } }),
  lock: (id: number, reason: string) => httpApi.post<TypeDataResponse<TypeUser>>(users.action(id, 'lock'), { reason }),
  unlock: (id: number) => httpApi.post<TypeDataResponse<TypeUser>>(users.action(id, 'unlock')),
  setRoles: (id: number, payload: { role_ids: number[]; lock_version: number }) =>
    httpApi.put<TypeDataResponse<TypeUser>>(users.roles(id), payload),
  resetPassword: (id: number) =>
    httpApi.post<TypeDataResponse<{ temporary_password: string }>>(users.action(id, 'reset-password')),
  revokeSessions: (id: number) => httpApi.post<void>(users.action(id, 'revoke-sessions')),
};

export type TypeUserApi = typeof realUserApi;

/** Set VITE_USE_API=true to use shoplite-api instead of the sample data. */
const userApi: TypeUserApi = env.VITE_USE_API ? realUserApi : mockUserApi;

export const apiGetUserList = userApi.list;
export const apiGetUserDetail = userApi.detail;
export const apiCreateUser = userApi.create;
export const apiUpdateUser = userApi.update;
export const apiDeleteUser = userApi.remove;
export const apiLockUser = userApi.lock;
export const apiUnlockUser = userApi.unlock;
export const apiSetUserRoles = userApi.setRoles;
export const apiResetUserPassword = userApi.resetPassword;
export const apiRevokeUserSessions = userApi.revokeSessions;
