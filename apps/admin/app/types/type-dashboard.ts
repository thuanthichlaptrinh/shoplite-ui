import type { TypeDataResponse } from '@repo/shared';
import type { TypeShopStatus } from './type-shop';

export type TypePeriodTotals = {
  revenue: number;
  orders: number;
  new_buyers: number;
  /** Percent of all orders placed in the period. null when there were none. */
  cancel_rate: number | null;
};

export type TypeShopPerformance = {
  id: number;
  name: string;
  location: string;
  status: TypeShopStatus;
  orders: number;
  previous_orders: number;
  revenue: number;
  previous_revenue: number;
};

export type TypeDashboard = {
  counts: {
    orders_to_confirm: number;
    orders_shipping: number;
    shops_active: number;
    shops_suspended: number;
    products_visible: number;
    products_hidden: number;
    categories_root: number;
    categories_child: number;
  };
  /** Shops opened in the last 7 days. */
  new_shops: number;
  /** One entry per day, oldest first. `previous_revenue` is the same position in the period before. */
  days: { date: string; revenue: number; previous_revenue: number; orders: number }[];
  current: TypePeriodTotals;
  previous: TypePeriodTotals;
  /** Best revenue first. */
  shops: TypeShopPerformance[];
};

export type TypeDashboardResponse = TypeDataResponse<TypeDashboard>;
