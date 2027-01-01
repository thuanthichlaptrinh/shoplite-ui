/**
 * Screens that are ready before their API. Turn a line into `true` when shoplite-api has it, and delete it with the next
 * one. A parameter the API does not know yet is refused, so none may be sent before that.
 */
export const FEATURES: Record<'marketplace', boolean> = {
  /** Phase 3: shops on the product list, hiding a product, and the numbers on top. */
  marketplace: false,
};
