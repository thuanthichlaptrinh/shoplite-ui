import type { TypeDataResponse, TypePaginatedResponse } from '@repo/shared';

export const ORDER_STATUSES = [
  'PENDING_PAYMENT',
  'PENDING_CONFIRMATION',
  'PROCESSING',
  'SHIPPING',
  'DELIVERED',
  'CANCELLED',
] as const;
export type TypeOrderStatus = (typeof ORDER_STATUSES)[number];

export type TypeOrderAction = 'confirm' | 'ship' | 'cancel';

/** Names and prices are copies taken when the order was placed (ORD-08). */
export type TypeOrderItem = {
  id: number;
  product_id: number;
  variant_id: number;
  product_name: string;
  variant_name: string;
  image_url: string | null;
  unit_price: number;
  quantity: number;
};

export type TypeOrderHistory = {
  id: number;
  to_status: TypeOrderStatus;
  actor: 'BUYER' | 'SELLER' | 'SYSTEM';
  reason: string | null;
  created_at: string;
};

export type TypeOrder = {
  id: number;
  code: string;
  status: TypeOrderStatus;
  payment_method: 'COD' | 'ONLINE';
  buyer_name: string;
  recipient_name: string;
  phone: string;
  address: string;
  note: string;
  items: TypeOrderItem[];
  total: number;
  cancel_reason: string | null;
  /** What the seller may do now. The screen never works it out from the status. */
  available_actions: TypeOrderAction[];
  history: TypeOrderHistory[];
  created_at: string;
};

export type TypeOrderListParams = {
  page: number;
  per_page: number;
  status?: TypeOrderStatus;
  /** Matches the order code, the buyer or a product name. */
  keyword?: string;
  /** YYYY-MM-DD, both ends included. */
  from?: string;
  to?: string;
};

export type TypeOrderListResponse = TypePaginatedResponse<TypeOrder>;
export type TypeOrderDetailResponse = TypeDataResponse<TypeOrder>;
export type TypeOrderSummaryResponse = TypeDataResponse<Record<TypeOrderStatus, number>>;
