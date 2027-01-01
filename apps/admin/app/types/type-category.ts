export type TypeCategory = {
  id: number;
  parent_id: number | null;
  name: string;
  slug: string;
  lock_version: number;
  created_at: string;
  updated_at: string;
};

export type TypeCategoryListParams = {
  page: number;
  per_page: number;
  keyword?: string;
};

export type TypeCategoryPayload = Pick<TypeCategory, 'name' | 'slug' | 'parent_id'>;
