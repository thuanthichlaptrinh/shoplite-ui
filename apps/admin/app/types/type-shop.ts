import type { TypeDataResponse, TypePaginatedResponse } from '@repo/shared';

export const SHOP_STATUSES = ['ACTIVE', 'SUSPENDED'] as const;
export type TypeShopStatus = (typeof SHOP_STATUSES)[number];

export type TypeShop = {
  id: number;
  name: string;
  location: string;
  owner_email: string;
  status: TypeShopStatus;
  product_count: number;
  /** Delivered and open orders of the last 30 days. */
  order_count: number;
  revenue: number;
  created_at: string;
};

export type TypeShopListParams = {
  page: number;
  per_page: number;
  status?: TypeShopStatus;
  keyword?: string;
};

export type TypeShopSummary = Record<TypeShopStatus, number> & { total: number; revenue: number };

export type TypeShopListResponse = TypePaginatedResponse<TypeShop>;
export type TypeShopSummaryResponse = TypeDataResponse<TypeShopSummary>;
export type TypeShopStatusResponse = TypeDataResponse<TypeShop>;
export type TypeShopNamesResponse = TypeDataResponse<Pick<TypeShop, 'id' | 'name'>[]>;
