export const PRODUCT_TABS = ['all', 'visible', 'hidden'] as const;
export type TypeProductTab = (typeof PRODUCT_TABS)[number];

export type TypeProduct = {
  id: number;
  category_id: number;
  category_name: string;
  name: string;
  slug: string;
  price: number;
  stock: number;
  lock_version: number;
  created_at: string;
  updated_at: string;

  // From phase 3 and 4 on. Only the sample data has them.
  image_url?: string | null;
  shop_id?: number;
  shop_name?: string;
  sold_count?: number;
  is_hidden?: boolean;
};

export type TypeProductDetail = TypeProduct & { description: string | null };

export type TypeProductPayload = Pick<
  TypeProductDetail,
  'category_id' | 'name' | 'slug' | 'description' | 'price' | 'stock'
>;

export type TypeProductListParams = {
  page: number;
  per_page: number;
  keyword?: string;
  /** Includes the categories below it. */
  category_id?: number;
  // Phase 3.
  tab?: TypeProductTab;
  shop_id?: number;
};

export type TypeProductSummary = Record<TypeProductTab, number> & { sold_out: number };
