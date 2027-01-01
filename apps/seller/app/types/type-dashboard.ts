import type { TypeDataResponse } from '@repo/shared';
import type { TypeOrderStatus } from './type-order';

/** Totals of one period. Revenue, orders and items leave out cancelled and unpaid orders. */
export type TypePeriodTotals = {
  revenue: number;
  orders: number;
  items: number;
  /** Percent of all orders placed in the period. null when there were none. */
  cancel_rate: number | null;
};

export type TypeProductPerformance = {
  id: number;
  name: string;
  image_url: string | null;
  quantity: number;
  previous_quantity: number;
  revenue: number;
  previous_revenue: number;
  /** null when the product has been deleted since. */
  stock: number | null;
};

export type TypeDashboard = {
  order_counts: Record<TypeOrderStatus, number>;
  sold_out_products: number;
  draft_products: number;
  /** One entry per day, oldest first. `previous_revenue` is the same position in the period before. */
  days: { date: string; revenue: number; previous_revenue: number; orders: number }[];
  current: TypePeriodTotals;
  previous: TypePeriodTotals;
  /** Best revenue first. */
  products: TypeProductPerformance[];
  low_stock: {
    product_id: number;
    product_name: string;
    variant_name: string;
    image_url: string | null;
    stock: number;
  }[];
};

export type TypeDashboardResponse = TypeDataResponse<TypeDashboard>;
