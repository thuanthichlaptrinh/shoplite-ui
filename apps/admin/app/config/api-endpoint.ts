export const API_ENDPOINT = {
  categories: {
    list: '/api/v1/admin/categories',
    detail: (id: number) => `/api/v1/admin/categories/${id}`,
  },
} as const;
