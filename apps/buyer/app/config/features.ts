import { USE_API } from '@/config/env';

/**
 * What a screen may show. Sample data has everything; shoplite-api gets there phase by phase, and refuses parameters
 * it does not know yet. When an API arrives, turn its line into `true`, and delete it when all are.
 */
export const FEATURES: Record<'productDetail' | 'priceFilter' | 'salesSort' | 'ratingFilter' | 'flashSale', boolean> = {
  /** Phase 3: BU-04, GET /buyer/products/{id} */
  productDetail: !USE_API,
  /** Phase 3: min_price, max_price */
  priceFilter: !USE_API,
  /** Phase 4: sort by what sells */
  salesSort: !USE_API,
  /** Phase 6: min_rating */
  ratingFilter: !USE_API,
  /** Phase 7 */
  flashSale: !USE_API,
};
