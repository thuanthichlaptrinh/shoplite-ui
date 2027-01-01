import type { TypePaginatedResponse } from '@repo/shared';
import type {
  TypeProductDetail,
  TypeProductListParams,
  TypeProductSort,
  TypeProductSummary,
} from '@/types/type-product';

const COMPARE: Record<TypeProductSort, (a: TypeProductDetail, b: TypeProductDetail) => number> = {
  popular: () => 0,
  newest: (a, b) => b.id - a.id,
  best_selling: (a, b) => b.sold_count - a.sold_count,
  price: (a, b) => a.price - b.price,
  '-price': (a, b) => b.price - a.price,
};

function toSummary(product: TypeProductDetail): TypeProductSummary {
  const { id, name, image_url, price, original_price, rating, sold_count, category_id, shop_location } = product;
  return { id, name, image_url, price, original_price, rating, sold_count, category_id, shop_location };
}

/** Stands in for the filtering, sorting and paging that GET /buyer/products will do. */
export function queryProducts(
  products: readonly TypeProductDetail[],
  params: TypeProductListParams,
): TypePaginatedResponse<TypeProductSummary> {
  const { page, per_page, sort, keyword, category_id, min_price, max_price, min_rating } = params;
  const needle = keyword?.toLowerCase();

  const matches = products
    .filter(
      (product) =>
        (!needle || product.name.toLowerCase().includes(needle)) &&
        (category_id === undefined || product.category_id === category_id) &&
        (min_price === undefined || product.price >= min_price) &&
        (max_price === undefined || product.price <= max_price) &&
        (min_rating === undefined || product.rating >= min_rating),
    )
    .sort(COMPARE[sort]);

  return {
    data: matches.slice((page - 1) * per_page, page * per_page).map(toSummary),
    meta: { total: matches.length, page, per_page, total_pages: Math.ceil(matches.length / per_page) },
  };
}
