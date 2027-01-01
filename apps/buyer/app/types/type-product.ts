import type { TypeDataResponse, TypePaginatedResponse } from '@repo/shared';

export type TypeCategory = {
  id: number;
  name: string;
  slug: string;
  image_url: string | null;
  children: TypeCategory[];
};

export type TypeShop = {
  id: number;
  name: string;
  location: string;
  rating: number;
  product_count: number;
  follower_count: number;
};

export type TypeVariant = {
  id: number;
  name: string;
  price: number;
  stock: number;
  image_url: string | null;
};

/** One card in a list. `price` is the lowest price among the variants. */
export type TypeProductSummary = {
  id: number;
  name: string;
  image_url: string | null;
  price: number;
  category_id: number;

  // Shown when the API sends them, each from its own phase on.
  original_price?: number;
  rating?: number | null;
  sold_count?: number;
  shop_location?: string;
};

export type TypeProductDetail = TypeProductSummary & {
  original_price: number;
  rating: number;
  sold_count: number;
  shop_location: string;
  description: string;
  review_count: number;
  images: string[];
  attributes: { name: string; value: string }[];
  /** What the variants differ by, for example "Màu sắc". */
  option_name: string;
  variants: TypeVariant[];
  shop: TypeShop;
};

export const PRODUCT_SORTS = ['popular', 'newest', 'best_selling', 'price', '-price'] as const;
export type TypeProductSort = (typeof PRODUCT_SORTS)[number];

export type TypeProductListParams = {
  page: number;
  per_page: number;
  sort: TypeProductSort;
  keyword?: string;
  category_id?: number;
  min_price?: number;
  max_price?: number;
  min_rating?: number;
};

export type TypeCategoryListResponse = TypeDataResponse<TypeCategory[]>;
export type TypeProductListResponse = TypePaginatedResponse<TypeProductSummary>;
export type TypeProductDetailResponse = TypeDataResponse<TypeProductDetail>;
