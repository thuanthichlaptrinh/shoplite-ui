export const API_ENDPOINT = {
  categories: {
    list: '/api/v1/admin/categories',
    detail: (id: number) => `/api/v1/admin/categories/${id}`,
  },
  /** Open to everyone, and the only one that returns the whole tree. */
  categoryTree: '/api/v1/buyer/categories',
  products: {
    list: '/api/v1/admin/products',
    detail: (id: number) => `/api/v1/admin/products/${id}`,
  },
  users: {
    list: '/api/v1/admin/users',
    detail: (id: number) => `/api/v1/admin/users/${id}`,
    roles: (id: number) => `/api/v1/admin/users/${id}/roles`,
    action: (id: number, action: 'lock' | 'unlock' | 'reset-password' | 'revoke-sessions') =>
      `/api/v1/admin/users/${id}/${action}`,
  },
  roles: {
    list: '/api/v1/admin/roles',
    assignable: '/api/v1/admin/roles/assignable',
    detail: (id: number) => `/api/v1/admin/roles/${id}`,
  },
  permissions: '/api/v1/admin/permissions',
} as const;
