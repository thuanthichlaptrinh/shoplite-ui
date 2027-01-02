export const API_ENDPOINT = {
  categories: {
    list: '/api/v1/admin/categories',
    detail: (id: number) => `/api/v1/admin/categories/${id}`,
    tree: '/api/v1/buyer/categories',
  },
  products: {
    list: '/api/v1/admin/products',
    summary: '/api/v1/admin/products/summary',
    detail: (id: number) => `/api/v1/admin/products/${id}`,
    action: (id: number, action: 'hide' | 'unhide') => `/api/v1/admin/products/${id}/${action}`,
  },
  shops: {
    list: '/api/v1/admin/shops',
    summary: '/api/v1/admin/shops/summary',
    action: (id: number, action: 'suspend' | 'activate') => `/api/v1/admin/shops/${id}/${action}`,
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
