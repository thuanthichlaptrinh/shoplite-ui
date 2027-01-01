export type TypeDataResponse<T> = { data: T };

export type TypePaginatedResponse<T> = {
  data: T[];
  meta: { total: number; page: number; per_page: number; total_pages: number };
};
