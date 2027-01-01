import type { TypePermission } from '@/types/type-role';

/** In menu order. The first one a person may see is where they arrive after signing in. */
export const PAGE_PERMISSIONS = [
  { path: '/', permission: 'dashboard.view' },
  { path: '/shops', permission: 'shop.view' },
  { path: '/categories', permission: 'category.view' },
  { path: '/products', permission: 'product.view' },
  { path: '/users', permission: 'user.view' },
  { path: '/roles', permission: 'role.view' },
] as const satisfies { path: string; permission: TypePermission }[];

/** `/users/12` belongs to `/users`. */
export const findPage = (pathname: string) =>
  PAGE_PERMISSIONS.find(({ path }) => (path === '/' ? pathname === '/' : `${pathname}/`.startsWith(`${path}/`)));

/** undefined when the person is not allowed to see any page. */
export const findFirstPage = (permissions: readonly string[]): string | undefined =>
  PAGE_PERMISSIONS.find(({ permission }) => permissions.includes(permission))?.path;
