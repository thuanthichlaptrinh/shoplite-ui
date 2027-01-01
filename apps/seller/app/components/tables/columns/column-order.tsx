import { formatDateTime, formatPrice } from '@repo/shared';
import { CompImage, CompStatus } from '@repo/ui';
import type { TableColumnsType } from 'antd';
import { Link } from 'react-router';
import { CompOrderActions } from '@/components/order/comp-order-actions';
import { ORDER_STATUS_TONE, orderStatusLabel } from '@/config/order-status';
import { translate } from '@/locales/translate';
import type { TypeOrder } from '@/types/type-order';

const NOTE = 'pt-0.5 text-xs text-(--app-text-muted)';

export const columnOrders = (): TableColumnsType<TypeOrder> => [
  {
    title: translate('order', 'column_order'),
    key: 'order',
    width: 170,
    render: (_, order) => (
      <>
        <Link to={`/orders/${order.id}`} className="font-medium text-(--app-text-strong) hover:text-(--app-primary)">
          {order.code}
        </Link>
        <p className={NOTE}>{order.buyer_name}</p>
      </>
    ),
  },
  {
    title: translate('order', 'column_products'),
    key: 'products',
    render: (_, { items }) => (
      <div className="flex items-center gap-3">
        <CompImage src={items[0]?.image_url} alt="" className="size-14 shrink-0 rounded-md" />
        <div className="min-w-0">
          <p className="line-clamp-2 font-medium">{items[0]?.product_name}</p>
          <p className={NOTE}>
            {items[0]?.variant_name} · x{items[0]?.quantity}
            {items.length > 1 ? ` · ${translate('order', 'more_items', { count: items.length - 1 })}` : ''}
          </p>
        </div>
      </div>
    ),
  },
  {
    title: translate('order', 'column_total'),
    key: 'total',
    width: 190,
    render: (_, order) => (
      <>
        {formatPrice(order.total)}
        <p className={NOTE}>{translate('order', `payment_${order.payment_method}`)}</p>
      </>
    ),
  },
  {
    title: translate('order', 'column_status'),
    key: 'status',
    width: 150,
    render: (_, order) => (
      <>
        <CompStatus tone={ORDER_STATUS_TONE[order.status]} label={orderStatusLabel(order.status)} />
        <p className="pt-1 text-xs text-(--app-text-muted)">{formatDateTime(order.created_at)}</p>
      </>
    ),
  },
  {
    title: translate('common', 'actions'),
    key: 'actions',
    width: 130,
    render: (_, order) => <CompOrderActions order={order} variant="row" />,
  },
];
