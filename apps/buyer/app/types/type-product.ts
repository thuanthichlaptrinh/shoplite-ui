export type TypeCategory = {
  id: number;
  name: string;
  image_url: string;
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
  original_price: number;
  rating: number;
  sold_count: number;
  category_id: number;
  shop_location: string;
};

export type TypeProductDetail = TypeProductSummary & {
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
