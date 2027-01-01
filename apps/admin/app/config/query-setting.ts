export const PER_PAGE = 20;
export const ROWS_PER_PAGE = 10;
/** The API's upper limit for per_page. */
export const MAX_PER_PAGE = 100;

export const QUERY_KEY = {
  getCategoryList: 'getCategoryList',
  getDashboard: 'getDashboard',
  getShopList: 'getShopList',
  getShopSummary: 'getShopSummary',
  getProductList: 'getProductList',
  getProductSummary: 'getProductSummary',
  getProductFilters: 'getProductFilters',
  getUserList: 'getUserList',
  getUser: 'getUser',
  getRoleList: 'getRoleList',
  getRole: 'getRole',
  getPermissions: 'getPermissions',
} as const;
