import type { TypeDataResponse, TypePaginatedResponse } from '@repo/shared';

export const PRODUCT_TABS = ['all', 'visible', 'hidden'] as const;
export type TypeProductTab = (typeof PRODUCT_TABS)[number];

export type TypeProduct = {
  id: number;
  category_id: number;
  category_name: string;
  shop_id: number;
  shop_name: string;
  name: string;
  slug: string;
  image_url: string | null;
  /** Lowest price of the active variants. */
  price: number;
  /** Of all active variants together. */
  stock: number;
  is_hidden: boolean;
  lock_version: number;
  created_at: string;
  updated_at: string;

  // From phase 4 on.
  sold_count?: number;
};

export type TypeProductListParams = {
  page: number;
  per_page: number;
  tab: TypeProductTab;
  /** Part of the name of the product or of its shop. */
  keyword?: string;
  /** Includes the categories below it. */
  category_id?: number;
  shop_id?: number;
};

export type TypeProductSummary = Record<TypeProductTab, number> & { sold_out: number };

export type TypeProductListResponse = TypePaginatedResponse<TypeProduct>;
export type TypeProductHideResponse = TypeDataResponse<TypeProduct>;
export type TypeProductSummaryResponse = TypeDataResponse<TypeProductSummary>;
