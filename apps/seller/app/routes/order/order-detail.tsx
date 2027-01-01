import { ApiError } from '@repo/api';
import { formatDateTime, formatPrice, useLocale } from '@repo/shared';
import { CompCard, CompImage, CompPageHeader, CompStatus } from '@repo/ui';
import { Alert, Spin, Steps, Timeline } from 'antd';
import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router';
import { CompLoadError } from '@/components/common/comp-load-error';
import { CompOrderActions } from '@/components/order/comp-order-actions';
import { ORDER_STATUS_TONE, ORDER_STEPS, orderStatusLabel } from '@/config/order-status';
import { useOrder } from '@/lib/hooks/use-order';
import { translate } from '@/locales/translate';
import NotFoundPage from '@/routes/error/not-found';
import type { TypeOrder, TypeOrderStatus } from '@/types/type-order';
import type { Route } from './+types/order-detail';

const ONLINE_STEPS: readonly TypeOrderStatus[] = ['PENDING_PAYMENT', ...ORDER_STEPS];

export default function OrderDetailPage({ params }: Route.ComponentProps) {
  useLocale();
  const query = useOrder(Number(params.id));

  if (query.error instanceof ApiError && query.error.status === 404) {
    return <NotFoundPage />;
  }
  if (query.isError) {
    return <CompLoadError onRetry={query.refetch} />;
  }
  return query.data ? <OrderDetail order={query.data.data} /> : <Spin className="py-40" />;
}

function OrderDetail({ order }: { order: TypeOrder }) {
  return (
    <>
      <Link to="/orders" className="flex items-center gap-1 self-start text-sm text-(--app-text-muted)">
        <ArrowLeft className="size-4" />
        {translate('nav', 'order_list')}
      </Link>
      <CompPageHeader
        title={translate('order', 'code', { code: order.code })}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <CompStatus tone={ORDER_STATUS_TONE[order.status]} label={orderStatusLabel(order.status)} />
            <CompOrderActions order={order} variant="page" />
          </div>
        }
      />
      {order.status === 'CANCELLED' ? (
        <Alert showIcon type="error" title={orderStatusLabel('CANCELLED')} description={order.cancel_reason} />
      ) : (
        <CompCard>
          <OrderProgress order={order} />
        </CompCard>
      )}
      <div className="grid items-start gap-4 xl:grid-cols-[1fr_22rem]">
        <OrderItems order={order} />
        <div className="flex flex-col gap-4">
          <CompCard title={translate('order', 'recipient')}>
            <p className="font-medium">{order.recipient_name}</p>
            <p className="text-sm">{order.phone}</p>
            <p className="pt-1 text-sm text-(--app-text-muted)">{order.address}</p>
            <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 border-t border-(--app-border) pt-4 text-sm">
              <dt className="text-(--app-text-muted)">{translate('order', 'buyer')}</dt>
              <dd className="text-right">{order.buyer_name}</dd>
              <dt className="text-(--app-text-muted)">{translate('order', 'payment')}</dt>
              <dd className="text-right">{translate('order', `payment_${order.payment_method}`)}</dd>
            </dl>
            {order.note ? (
              <p className="mt-4 rounded-md bg-(--app-primary-soft) p-3 text-sm">
                <strong className="block pb-1 font-medium">{translate('order', 'note')}</strong>
                {order.note}
              </p>
            ) : null}
          </CompCard>
          <CompCard title={translate('order', 'history')}>
            <Timeline
              items={order.history.toReversed().map((entry, index) => ({
                key: entry.id,
                color: index === 0 ? 'var(--app-primary)' : 'gray',
                content: (
                  <div className="text-sm">
                    <p className="font-medium">{orderStatusLabel(entry.to_status)}</p>
                    <p className="text-xs text-(--app-text-muted)">
                      {formatDateTime(entry.created_at)} · {translate('order', `actor_${entry.actor}`)}
                    </p>
                    {entry.reason ? <p className="pt-1">{entry.reason}</p> : null}
                  </div>
                ),
              }))}
            />
          </CompCard>
        </div>
      </div>
    </>
  );
}

function OrderProgress({ order }: { order: TypeOrder }) {
  const steps = order.payment_method === 'ONLINE' ? ONLINE_STEPS : ORDER_STEPS;
  const current = steps.indexOf(order.status);

  return (
    <Steps
      // Counting the final step as done turns the last dot into a tick.
      current={order.status === 'DELIVERED' ? steps.length : current}
      titlePlacement="vertical"
      items={steps.map((status) => {
        const entry = order.history.find((item) => item.to_status === status);
        return { title: orderStatusLabel(status), content: entry ? formatDateTime(entry.created_at) : null };
      })}
    />
  );
}

function OrderItems({ order }: { order: TypeOrder }) {
  return (
    <CompCard
      title={translate('order', 'items')}
      hint={translate('order', 'placed_at', { date: formatDateTime(order.created_at) })}
    >
      <div className="overflow-x-auto">
        <table className="w-full min-w-120 text-sm">
          <thead className="bg-(--app-bg-subtle) text-(--app-text-muted)">
            <tr>
              <th className="p-3 text-left font-normal">{translate('order', 'column_products')}</th>
              <th className="p-3 text-right font-normal">{translate('order', 'unit_price')}</th>
              <th className="p-3 text-right font-normal">{translate('order', 'quantity')}</th>
              <th className="p-3 text-right font-normal">{translate('order', 'amount')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-(--app-border)">
            {order.items.map((item) => (
              <tr key={item.id}>
                <td className="p-3">
                  <div className="flex items-center gap-3">
                    <CompImage src={item.image_url} alt="" className="size-14 shrink-0 rounded-sm" />
                    <div>
                      <Link
                        to={`/products/${item.product_id}`}
                        className="text-(--app-text-strong) hover:text-(--app-primary)"
                      >
                        {item.product_name}
                      </Link>
                      <p className="text-xs text-(--app-text-muted)">{item.variant_name}</p>
                    </div>
                  </div>
                </td>
                <td className="p-3 text-right">{formatPrice(item.unit_price)}</td>
                <td className="p-3 text-right">{item.quantity}</td>
                <td className="p-3 text-right">{formatPrice(item.unit_price * item.quantity)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <dl className="mt-3 ml-auto grid max-w-72 grid-cols-2 gap-y-2 border-t border-(--app-border) pt-4 text-sm">
        <dt className="text-(--app-text-muted)">{translate('order', 'shipping_fee')}</dt>
        <dd className="text-right">{translate('order', 'free')}</dd>
        <dt className="self-center text-(--app-text-muted)">{translate('order', 'total')}</dt>
        <dd className="text-right text-xl font-medium text-(--app-primary)">{formatPrice(order.total)}</dd>
      </dl>
    </CompCard>
  );
}
