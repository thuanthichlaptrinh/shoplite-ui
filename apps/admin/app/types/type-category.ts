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

export type TypeCategoryPayload = Pick<TypeCategory, 'name' | 'slug' | 'parent_id'>;
