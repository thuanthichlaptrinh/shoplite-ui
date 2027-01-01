import { respondData, type TypeDataResponse, type TypePaginatedResponse } from '@repo/shared';
import { changeOrder, countOrders, findOrder, listOrders } from '@/mocks/orders';
import type { TypeOrder, TypeOrderAction, TypeOrderListParams, TypeOrderStatus } from '@/types/type-order';

/** GET /seller/orders */
export async function apiGetOrderList(params: TypeOrderListParams): Promise<TypePaginatedResponse<TypeOrder>> {
  return listOrders(params);
}

/** GET /seller/orders/summary */
export async function apiGetOrderSummary(): Promise<TypeDataResponse<Record<TypeOrderStatus, number>>> {
  return respondData(countOrders());
}

/** GET /seller/orders/{id} */
export async function apiGetOrderDetail(id: number): Promise<TypeDataResponse<TypeOrder>> {
  return respondData(findOrder(id));
}

/** POST /seller/orders/{id}/confirm, /ship and /cancel */
export async function apiChangeOrder(
  id: number,
  action: TypeOrderAction,
  reason: string | null = null,
): Promise<TypeDataResponse<TypeOrder>> {
  return respondData(changeOrder(id, action, reason));
}
