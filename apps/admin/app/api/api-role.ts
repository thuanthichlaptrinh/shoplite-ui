import { httpApi } from '@/api/http-api';
import { API_ENDPOINT } from '@/config/api-endpoint';
import type {
  TypePermissionGroupsResponse,
  TypeRoleCreateRequest,
  TypeRoleDetailResponse,
  TypeRoleListResponse,
  TypeRoleUpdateRequest,
} from '@/types/type-role';

/** AD-11-API-01: every role, with how many people hold it. */
export function apiGetRoleList(signal?: AbortSignal): Promise<TypeRoleListResponse> {
  return httpApi.get<TypeRoleListResponse>(API_ENDPOINT.roles.list, { signal });
}

/** AD-11-API-07: only the roles that the signed-in person may give to somebody. */
export function apiGetAssignableRoles(signal?: AbortSignal): Promise<TypeRoleListResponse> {
  return httpApi.get<TypeRoleListResponse>(API_ENDPOINT.roles.assignable, { signal });
}

/** AD-11-API-02: one role with its permissions. */
export function apiGetRoleDetail(id: number, signal?: AbortSignal): Promise<TypeRoleDetailResponse> {
  return httpApi.get<TypeRoleDetailResponse>(API_ENDPOINT.roles.detail(id), { signal });
}

/** AD-11-API-06: every permission, in the groups of the role form. */
export function apiGetPermissionGroups(signal?: AbortSignal): Promise<TypePermissionGroupsResponse> {
  return httpApi.get<TypePermissionGroupsResponse>(API_ENDPOINT.permissions, { signal });
}

/** AD-11-API-03: create a role. */
export function apiCreateRole(body: TypeRoleCreateRequest): Promise<TypeRoleDetailResponse> {
  return httpApi.post<TypeRoleDetailResponse>(API_ENDPOINT.roles.list, body);
}

/** AD-11-API-04: update a role. Takes effect at once for everybody who holds it. */
export function apiUpdateRole(id: number, body: TypeRoleUpdateRequest): Promise<TypeRoleDetailResponse> {
  return httpApi.put<TypeRoleDetailResponse>(API_ENDPOINT.roles.detail(id), body);
}

/** AD-11-API-05: delete a role that nobody holds. */
export function apiDeleteRole(id: number, lockVersion: number): Promise<void> {
  return httpApi.delete(API_ENDPOINT.roles.detail(id), { params: { lock_version: lockVersion } });
}
