export const API_ENDPOINT = {
  categories: '/api/v1/buyer/categories',
  products: {
    list: '/api/v1/buyer/products',
    detail: (id: number) => `/api/v1/buyer/products/${id}`,
  },
} as const;
