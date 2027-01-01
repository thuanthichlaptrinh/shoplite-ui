import dayjs from 'dayjs';
import {
  ORDER_STATUSES,
  type TypeOrder,
  type TypeOrderAction,
  type TypeOrderListParams,
  type TypeOrderStatus,
} from '@/types/type-order';
import { db } from './db';
import { invalidTransition, notFound } from './fail';

/** The seller's part of the order state machine (ORD-10). */
const TRANSITIONS: Record<TypeOrderAction, { from: TypeOrderStatus; to: TypeOrderStatus }> = {
  confirm: { from: 'PENDING_CONFIRMATION', to: 'PROCESSING' },
  ship: { from: 'PROCESSING', to: 'SHIPPING' },
  cancel: { from: 'PENDING_CONFIRMATION', to: 'CANCELLED' },
};
const ACTIONS = Object.keys(TRANSITIONS) as TypeOrderAction[];

type StoredOrder = Omit<TypeOrder, 'available_actions'>;

const withActions = (order: StoredOrder): TypeOrder => ({
  ...order,
  available_actions: ACTIONS.filter((action) => TRANSITIONS[action].from === order.status),
});

function matches(order: StoredOrder, { keyword, from, to }: TypeOrderListParams): boolean {
  const needle = keyword?.toLowerCase();
  const date = dayjs(order.created_at).format('YYYY-MM-DD');
  return (
    (!needle ||
      [order.code, order.buyer_name, ...order.items.map((item) => item.product_name)].some((text) =>
        text.toLowerCase().includes(needle),
      )) &&
    (!from || date >= from) &&
    (!to || date <= to)
  );
}

export function listOrders(params: TypeOrderListParams) {
  const { page, per_page, status } = params;
  const found = db.orders.filter((order) => (!status || order.status === status) && matches(order, params));
  return {
    data: found.slice((page - 1) * per_page, page * per_page).map(withActions),
    meta: { total: found.length, page, per_page, total_pages: Math.ceil(found.length / per_page) },
  };
}

export function countOrders(): Record<TypeOrderStatus, number> {
  return Object.fromEntries(
    ORDER_STATUSES.map((status) => [status, db.orders.filter((order) => order.status === status).length]),
  ) as Record<TypeOrderStatus, number>;
}

export function findOrder(id: number): TypeOrder {
  const order = db.orders.find((item) => item.id === id);
  if (!order) {
    throw notFound();
  }
  return withActions(order);
}

export function changeOrder(id: number, action: TypeOrderAction, reason: string | null): TypeOrder {
  const order = findOrder(id);
  const { from, to } = TRANSITIONS[action];
  if (order.status !== from) {
    throw invalidTransition();
  }

  const next: StoredOrder = {
    ...order,
    status: to,
    cancel_reason: reason,
    history: [
      ...order.history,
      { id: db.nextId++, to_status: to, actor: 'SELLER', reason, created_at: new Date().toISOString() },
    ],
  };
  db.orders = db.orders.map((item) => (item.id === id ? next : item));

  if (action === 'cancel') {
    // ORD-11: the goods go back to stock together with the cancellation.
    db.products = db.products.map((product) => ({
      ...product,
      variants: product.variants.map((variant) => {
        const returned = order.items.filter((item) => item.variant_id === variant.id);
        return { ...variant, stock: returned.reduce((stock, item) => stock + item.quantity, variant.stock) };
      }),
    }));
  }
  return withActions(next);
}
