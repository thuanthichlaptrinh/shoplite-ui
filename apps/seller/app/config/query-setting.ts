export const PRODUCTS_PER_PAGE = 10;
export const ORDERS_PER_PAGE = 10;
/** Milliseconds. */
export const SHOP_STALE_TIME = 60_000;

export const QUERY_KEY = {
  getShop: 'getShop',
  getCategories: 'getCategories',
  getProductList: 'getProductList',
  getProductSummary: 'getProductSummary',
  getProductDetail: 'getProductDetail',
  getStockOverview: 'getStockOverview',
  getOrderList: 'getOrderList',
  getOrderSummary: 'getOrderSummary',
  getOrderDetail: 'getOrderDetail',
  getDashboard: 'getDashboard',
} as const;
