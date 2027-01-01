import type { TypeDataResponse } from '@repo/shared';

/** Same list as shoplite-api (src/modules/identity/domain/permission.ts) and permission-list.csv. */
export const PERMISSIONS = [
  'dashboard.view',
  'category.view',
  'category.manage',
  'product.view',
  'product.manage',
  'product.moderate',
  'shop.view',
  'shop.moderate',
  'user.view',
  'user.manage',
  'user.assign_role',
  'role.view',
  'role.manage',
  'order.view',
  'order.cancel',
  'payment.view',
  'payment.manage',
  'flash_sale.manage',
  'audit.view',
] as const;
export type TypePermission = (typeof PERMISSIONS)[number];

export const PERMISSION_GROUP_NAMES = [
  'dashboard',
  'category',
  'product',
  'shop',
  'user',
  'role',
  'order',
  'payment',
  'flash_sale',
  'audit',
] as const;

export type TypePermissionGroup = {
  group: (typeof PERMISSION_GROUP_NAMES)[number];
  permissions: { code: TypePermission; requires: TypePermission[] }[];
};

export type TypeRole = {
  id: number;
  code: string;
  name: string;
  description: string;
  /** Cannot be changed or deleted. */
  is_system: boolean;
  permissions: TypePermission[];
  user_count: number;
  lock_version: number;
  updated_at: string;
};

export type TypeRoleSaveRequest = Pick<TypeRole, 'name' | 'description' | 'permissions'>;

/** `lock_version` is the one the form was opened with. */
export type TypeRoleUpdateRequest = TypeRoleSaveRequest & { lock_version: number };

export type TypeRoleCreateRequest = TypeRoleSaveRequest & { code: string };

export type TypeRoleListResponse = TypeDataResponse<TypeRole[]>;
export type TypeRoleDetailResponse = TypeDataResponse<TypeRole>;
export type TypePermissionGroupsResponse = TypeDataResponse<TypePermissionGroup[]>;
