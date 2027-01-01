import type { TypeDataResponse, TypePaginatedResponse } from '@repo/shared';
import { buildDashboard } from '@/mocks/dashboard';
import { changeOrder, countOrders, findOrder, listOrders } from '@/mocks/orders';
import type { TypeDashboard } from '@/types/type-dashboard';
import type { TypeOrder, TypeOrderAction, TypeOrderListParams, TypeOrderStatus } from '@/types/type-order';

/** GET /seller/orders */
export async function apiGetOrderList(params: TypeOrderListParams): Promise<TypePaginatedResponse<TypeOrder>> {
  return listOrders(params);
}

/** GET /seller/orders/summary */
export async function apiGetOrderSummary(): Promise<TypeDataResponse<Record<TypeOrderStatus, number>>> {
  return { data: countOrders() };
}

/** GET /seller/orders/{id} */
export async function apiGetOrder(id: number): Promise<TypeDataResponse<TypeOrder>> {
  return { data: findOrder(id) };
}

/** POST /seller/orders/{id}/confirm, /ship and /cancel */
export async function apiChangeOrder(
  id: number,
  action: TypeOrderAction,
  reason: string | null = null,
): Promise<TypeDataResponse<TypeOrder>> {
  return { data: changeOrder(id, action, reason) };
}

/** GET /seller/dashboard?days= */
export async function apiGetDashboard(days: number): Promise<TypeDataResponse<TypeDashboard>> {
  return { data: buildDashboard(days) };
}
