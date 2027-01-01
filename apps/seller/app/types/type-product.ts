export type TypeCategory = { id: number; name: string };

export type TypeVariant = {
  id: number;
  name: string;
  sku: string;
  price: number;
  stock: number;
  is_active: boolean;
  /** A variant that appears in an order can be switched off, not deleted (PRD-17). */
  is_sold: boolean;
};

export type TypeProduct = {
  id: number;
  name: string;
  category_id: number;
  description: string;
  status: 'DRAFT' | 'PUBLISHED';
  /** Hidden by an admin: buyers cannot see it whatever its status. */
  is_hidden: boolean;
  images: string[];
  /** Empty when the product has a single, default variant. */
  option_name: string;
  variants: TypeVariant[];
  sold_count: number;
  lock_version: number;
  updated_at: string;
};

export type TypeProductPayload = Pick<
  TypeProduct,
  'name' | 'category_id' | 'description' | 'images' | 'option_name'
> & {
  /** `id` is absent for a new variant. */
  variants: (Omit<TypeVariant, 'id' | 'is_sold'> & { id?: number })[];
};

/** Published, visible products only. */
export type TypeStockOverview = {
  value: number;
  in_stock: number;
  low_stock: number;
  sold_out: number;
};

export const PRODUCT_TABS = ['all', 'selling', 'sold_out', 'draft', 'hidden'] as const;
export type TypeProductTab = (typeof PRODUCT_TABS)[number];

export const PRODUCT_SORTS = ['-updated_at', 'name', '-sold_count', 'stock'] as const;
export type TypeProductSort = (typeof PRODUCT_SORTS)[number];

export type TypeProductListParams = {
  page: number;
  per_page: number;
  tab: TypeProductTab;
  sort: TypeProductSort;
  keyword?: string;
  category_id?: number;
};
