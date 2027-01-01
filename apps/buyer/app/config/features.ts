/**
 * Parts that are ready before their API. Turn a line into `true` when shoplite-api has it, and delete it with the next
 * one. A parameter the API does not know yet is refused, so none may be sent before that.
 */
export const FEATURES: Record<'productDetail' | 'priceFilter' | 'salesSort' | 'ratingFilter' | 'flashSale', boolean> = {
  /** Phase 3: BU-04-API-01. The cart needs it too. */
  productDetail: false,
  /** Phase 3: min_price, max_price. */
  priceFilter: false,
  /** Phase 4: sort by what sells. */
  salesSort: false,
  /** Phase 6: min_rating. */
  ratingFilter: false,
  /** Phase 7. */
  flashSale: false,
};
