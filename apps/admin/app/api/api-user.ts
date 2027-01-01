import { httpApi } from '@/api/http-api';
import { API_ENDPOINT } from '@/config/api-endpoint';
import type {
  TypeUserCreateRequest,
  TypeUserCreateResponse,
  TypeUserDetailResponse,
  TypeUserListParams,
  TypeUserListResponse,
  TypeUserPasswordResponse,
  TypeUserRolesRequest,
  TypeUserSaveResponse,
  TypeUserUpdateRequest,
} from '@/types/type-user';

/** AD-09-API-01: one page of people, filtered by role and status. */
export function apiGetUserList(params: TypeUserListParams, signal?: AbortSignal): Promise<TypeUserListResponse> {
  return httpApi.get<TypeUserListResponse>(API_ENDPOINT.users.list, { params, signal });
}

/** AD-09-API-02: one person with the latest changes to the account. */
export function apiGetUserDetail(id: number, signal?: AbortSignal): Promise<TypeUserDetailResponse> {
  return httpApi.get<TypeUserDetailResponse>(API_ENDPOINT.users.detail(id), { signal });
}

/** AD-09-API-03: create a staff member. The password can be read this once only. */
export function apiCreateUser(body: TypeUserCreateRequest): Promise<TypeUserCreateResponse> {
  return httpApi.post<TypeUserCreateResponse>(API_ENDPOINT.users.list, body);
}

/** AD-09-API-04: update name and email. */
export function apiUpdateUser(id: number, body: TypeUserUpdateRequest): Promise<TypeUserSaveResponse> {
  return httpApi.put<TypeUserSaveResponse>(API_ENDPOINT.users.detail(id), body);
}

/** AD-09-API-05: delete an account. */
export function apiDeleteUser(id: number, lockVersion: number): Promise<void> {
  return httpApi.delete(API_ENDPOINT.users.detail(id), { params: { lock_version: lockVersion } });
}

/** AD-09-API-06: lock an account and sign it out everywhere. */
export function apiLockUser(id: number, reason: string): Promise<TypeUserSaveResponse> {
  return httpApi.post<TypeUserSaveResponse>(API_ENDPOINT.users.action(id, 'lock'), { reason });
}

/** AD-09-API-07: unlock an account. */
export function apiUnlockUser(id: number): Promise<TypeUserSaveResponse> {
  return httpApi.post<TypeUserSaveResponse>(API_ENDPOINT.users.action(id, 'unlock'));
}

/** AD-09-API-08: replace the roles of one person. */
export function apiSetUserRoles(id: number, body: TypeUserRolesRequest): Promise<TypeUserSaveResponse> {
  return httpApi.put<TypeUserSaveResponse>(API_ENDPOINT.users.roles(id), body);
}

/** AD-09-API-09: give a new temporary password. It can be read this once only. */
export function apiResetUserPassword(id: number): Promise<TypeUserPasswordResponse> {
  return httpApi.post<TypeUserPasswordResponse>(API_ENDPOINT.users.action(id, 'reset-password'));
}

/** AD-09-API-10: sign one person out on every device. */
export function apiRevokeUserSessions(id: number): Promise<void> {
  return httpApi.post<void>(API_ENDPOINT.users.action(id, 'revoke-sessions'));
}
