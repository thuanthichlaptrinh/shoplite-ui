import type { TypeDataResponse, TypePaginatedResponse } from '@repo/shared';

export const USER_STATUSES = ['ACTIVE', 'LOCKED'] as const;
export type TypeUserStatus = (typeof USER_STATUSES)[number];

export type TypeUser = {
  id: number;
  email: string;
  full_name: string;
  status: TypeUserStatus;
  roles: { id: number; code: string; name: string }[];
  must_change_password: boolean;
  last_login_at: string | null;
  lock_version: number;
  created_at: string;
};

export const USER_CHANGES = [
  'user.created',
  'user.updated',
  'user.locked',
  'user.unlocked',
  'user.deleted',
  'user.roles_changed',
  'user.password_reset',
  'user.sessions_revoked',
] as const;

export type TypeUserDetail = TypeUser & {
  active_sessions: number;
  /** Newest first. */
  recent_changes: {
    action: (typeof USER_CHANGES)[number];
    actor_name: string;
    reason: string | null;
    created_at: string;
  }[];
};

export type TypeUserListParams = {
  page: number;
  per_page: number;
  keyword?: string;
  role_id?: number;
  status?: TypeUserStatus;
};

export type TypeUserSaveRequest = Pick<TypeUser, 'email' | 'full_name'>;

/** Given by what people do: register, open a shop. Never by hand. */
export const EARNED_ROLES: readonly string[] = ['BUYER', 'SELLER'];
export const isStaffRole = (role: { code: string }): boolean => !EARNED_ROLES.includes(role.code);

/** `lock_version` is the one the form was opened with. */
export type TypeUserUpdateRequest = TypeUserSaveRequest & { lock_version: number };

export type TypeUserCreateRequest = TypeUserSaveRequest & { role_ids: number[] };

export type TypeUserRolesRequest = { role_ids: number[]; lock_version: number };

export type TypeUserListResponse = TypePaginatedResponse<TypeUser>;
export type TypeUserDetailResponse = TypeDataResponse<TypeUserDetail>;
export type TypeUserSaveResponse = TypeDataResponse<TypeUser>;
export type TypeUserCreateResponse = TypeDataResponse<TypeUser & { temporary_password: string }>;
export type TypeUserPasswordResponse = TypeDataResponse<{ temporary_password: string }>;
