export const PRODUCT_TABS = ['all', 'visible', 'hidden'] as const;
export type TypeProductTab = (typeof PRODUCT_TABS)[number];

export type TypeProduct = {
  id: number;
  name: string;
  image_url: string | null;
  category_id: number;
  category_name: string;
  shop_id: number;
  shop_name: string;
  /** Lowest price among the variants. */
  price: number;
  stock: number;
  sold_count: number;
  is_hidden: boolean;
  updated_at: string;
};

export type TypeProductListParams = {
  page: number;
  per_page: number;
  tab: TypeProductTab;
  keyword?: string;
  category_id?: number;
  shop_id?: number;
};

export type TypeProductSummary = Record<TypeProductTab, number> & { sold_out: number };
