export const PER_PAGE = 20;
export const ROWS_PER_PAGE = 10;
/** The API's upper limit for per_page. */
export const MAX_PER_PAGE = 100;

export const QUERY_KEY = {
  getCategoryList: 'getCategoryList',
  getCategoryTree: 'getCategoryTree',
  getDashboard: 'getDashboard',
  getShopList: 'getShopList',
  getShopSummary: 'getShopSummary',
  getProductList: 'getProductList',
  getProductSummary: 'getProductSummary',
  getShopNames: 'getShopNames',
  getUserList: 'getUserList',
  getUserDetail: 'getUserDetail',
  getRoleList: 'getRoleList',
  getRoleDetail: 'getRoleDetail',
  getPermissions: 'getPermissions',
} as const;
