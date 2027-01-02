/**
 * Parts that are ready before their API. Turn a line into `true` when shoplite-api has it, and delete it with the next
 * one.
 */
export const FEATURES: Record<'sales', boolean> = {
  /** Phase 4: how many of a product were sold. */
  sales: false,
};
