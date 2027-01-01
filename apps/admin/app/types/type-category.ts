import type { TypeDataResponse, TypePaginatedResponse } from '@repo/shared';

export type TypeCategory = {
  id: number;
  parent_id: number | null;
  name: string;
  slug: string;
  lock_version: number;
  created_at: string;
  updated_at: string;
};

/** One branch of the tree. */
export type TypeCategoryNode = Pick<TypeCategory, 'id' | 'name'> & { children: TypeCategoryNode[] };

export type TypeCategoryListParams = {
  page: number;
  per_page: number;
  keyword?: string;
};

export type TypeCategorySaveRequest = Pick<TypeCategory, 'name' | 'slug' | 'parent_id'>;

/** `lock_version` is the one the form was opened with. */
export type TypeCategoryUpdateRequest = TypeCategorySaveRequest & { lock_version: number };

export type TypeCategoryListResponse = TypePaginatedResponse<TypeCategory>;
export type TypeCategoryTreeResponse = TypeDataResponse<TypeCategoryNode[]>;
export type TypeCategorySaveResponse = TypeDataResponse<TypeCategory>;
