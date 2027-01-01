import { respondData } from '@repo/shared';
import { changeOrder, countOrders, findOrder, listOrders } from '@/mocks/orders';
import type {
  TypeOrderAction,
  TypeOrderDetailResponse,
  TypeOrderListParams,
  TypeOrderListResponse,
  TypeOrderSummaryResponse,
} from '@/types/type-order';

/** GET /seller/orders */
export async function apiGetOrderList(params: TypeOrderListParams): Promise<TypeOrderListResponse> {
  return listOrders(params);
}

/** GET /seller/orders/summary */
export async function apiGetOrderSummary(): Promise<TypeOrderSummaryResponse> {
  return respondData(countOrders());
}

/** GET /seller/orders/{id} */
export async function apiGetOrderDetail(id: number): Promise<TypeOrderDetailResponse> {
  return respondData(findOrder(id));
}

/** POST /seller/orders/{id}/confirm, /ship and /cancel */
export async function apiChangeOrder(
  id: number,
  action: TypeOrderAction,
  reason: string | null = null,
): Promise<TypeOrderDetailResponse> {
  return respondData(changeOrder(id, action, reason));
}
