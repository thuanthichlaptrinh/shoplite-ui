import { formatNumber, formatPrice, percentChange, useLocale } from '@repo/shared';
import {
  CompCard,
  CompChange,
  CompCountCards,
  CompImage,
  CompPageHeader,
  CompSalesPanel,
  CompStatus,
  CompTipBanner,
  type CountCard,
  type SalesMetric,
} from '@repo/ui';
import { Empty, Input, Segmented, Skeleton, Table } from 'antd';
import { ClipboardCheck, Package, Search, TriangleAlert, Truck } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router';
import { CompLoadError } from '@/components/common/comp-load-error';
import { columnProductPerformance } from '@/components/tables/columns/column-product-performance';
import { useDashboard } from '@/lib/hooks/use-order';
import { translate } from '@/locales/translate';
import type { TypeDashboard } from '@/types/type-dashboard';

const getPeriods = () => [
  { value: 7, label: translate('dashboard', 'last_7') },
  { value: 14, label: translate('dashboard', 'last_14') },
];
const PERFORMANCE_PAGE_SIZE = 6;

/** Waiting orders come first, otherwise more products. */
function getTip(pendingOrders: number) {
  return pendingOrders > 0
    ? {
        title: translate('dashboard', 'tip_orders', { count: pendingOrders }),
        text: translate('dashboard', 'tip_orders_text'),
        actionLabel: translate('dashboard', 'tip_orders_action'),
        to: '/orders?status=PENDING_CONFIRMATION',
      }
    : {
        title: translate('dashboard', 'tip_products'),
        text: translate('dashboard', 'tip_products_text'),
        actionLabel: translate('dashboard', 'tip_products_action'),
        to: '/products/new',
      };
}

function getCards(data: TypeDashboard): CountCard[] {
  const { order_counts: orders } = data;
  return [
    {
      title: translate('dashboard', 'card_todo'),
      icon: ClipboardCheck,
      items: [
        {
          label: translate('dashboard', 'to_confirm'),
          count: orders.PENDING_CONFIRMATION,
          to: '/orders?status=PENDING_CONFIRMATION',
        },
        { label: translate('dashboard', 'to_ship'), count: orders.PROCESSING, to: '/orders?status=PROCESSING' },
      ],
    },
    {
      title: translate('dashboard', 'card_delivery'),
      icon: Truck,
      items: [
        { label: translate('dashboard', 'shipping'), count: orders.SHIPPING, to: '/orders?status=SHIPPING' },
        { label: translate('dashboard', 'delivered'), count: orders.DELIVERED, to: '/orders?status=DELIVERED' },
      ],
    },
    {
      title: translate('dashboard', 'card_products'),
      icon: Package,
      items: [
        { label: translate('dashboard', 'sold_out'), count: data.sold_out_products, to: '/products?tab=sold_out' },
        { label: translate('dashboard', 'draft'), count: data.draft_products, to: '/products?tab=draft' },
      ],
    },
    {
      title: translate('dashboard', 'card_issues'),
      icon: TriangleAlert,
      items: [
        {
          label: translate('dashboard', 'unpaid'),
          count: orders.PENDING_PAYMENT,
          to: '/orders?status=PENDING_PAYMENT',
        },
        { label: translate('dashboard', 'cancelled'), count: orders.CANCELLED, to: '/orders?status=CANCELLED' },
      ],
    },
  ];
}

export default function DashboardPage() {
  useLocale();
  const [days, setDays] = useState(7);
  const dashboard = useDashboard(days);

  if (dashboard.isError) {
    return <CompLoadError onRetry={dashboard.refetch} />;
  }
  const data = dashboard.data?.data;

  return (
    <>
      <CompPageHeader
        title={translate('dashboard', 'title')}
        actions={<Segmented value={days} options={getPeriods()} onChange={setDays} />}
      />
      {data ? (
        <>
          <CompTipBanner {...getTip(data.order_counts.PENDING_CONFIRMATION)} />
          <CompCountCards cards={getCards(data)} />
          <Sales data={data} />
          <div className="grid items-start gap-5 2xl:grid-cols-[1fr_22rem]">
            <Performance products={data.products} />
            <LowStock items={data.low_stock} />
          </div>
        </>
      ) : (
        <Skeleton active className="min-h-dvh" paragraph={{ rows: 14 }} />
      )}
    </>
  );
}

function Sales({ data }: { data: TypeDashboard }) {
  const { current, previous } = data;
  const averageOf = (totals: TypeDashboard['current']) =>
    totals.orders > 0 ? Math.round(totals.revenue / totals.orders) : 0;
  const rateChange =
    current.cancel_rate === null || previous.cancel_rate === null
      ? null
      : Math.round(current.cancel_rate - previous.cancel_rate);

  const metrics: SalesMetric[] = [
    {
      label: translate('dashboard', 'orders'),
      value: formatNumber(current.orders),
      change: <CompChange value={percentChange(current.orders, previous.orders)} />,
    },
    {
      label: translate('dashboard', 'items_sold'),
      value: formatNumber(current.items),
      change: <CompChange value={percentChange(current.items, previous.items)} />,
    },
    {
      label: translate('dashboard', 'average'),
      value: formatPrice(averageOf(current)),
      change: <CompChange value={percentChange(averageOf(current), averageOf(previous))} />,
    },
    {
      label: translate('dashboard', 'cancel_rate'),
      value: current.cancel_rate === null ? '–' : `${Math.round(current.cancel_rate)}%`,
      change: (
        <CompChange
          lowerIsBetter
          value={rateChange}
          text={translate('dashboard', 'points', { count: rateChange ?? 0 })}
        />
      ),
    },
  ];

  return (
    <CompSalesPanel
      title={translate('dashboard', 'sales')}
      hint={translate('dashboard', 'sales_hint')}
      revenue={current.revenue}
      previousRevenue={previous.revenue}
      days={data.days}
      metrics={metrics}
      labels={{
        chart: translate('dashboard', 'chart_label'),
        thisPeriod: translate('dashboard', 'this_period'),
        previousPeriod: translate('dashboard', 'previous_period'),
        orders: (count) => translate('dashboard', 'orders_count', { count }),
        compared: translate('dashboard', 'compared'),
        noPrevious: translate('dashboard', 'no_previous'),
      }}
    />
  );
}

function Performance({ products }: { products: TypeDashboard['products'] }) {
  const [keyword, setKeyword] = useState('');
  const needle = keyword.trim().toLowerCase();
  const shown = products.filter((product) => product.name.toLowerCase().includes(needle));

  return (
    <CompCard
      title={translate('dashboard', 'performance')}
      extra={
        <Input
          allowClear
          variant="filled"
          className="w-56"
          value={keyword}
          prefix={<Search className="size-4 text-(--app-text-muted)" />}
          placeholder={translate('dashboard', 'performance_search')}
          aria-label={translate('dashboard', 'performance_search')}
          onChange={(event) => setKeyword(event.target.value)}
        />
      }
    >
      <Table
        rowKey="id"
        columns={columnProductPerformance()}
        dataSource={shown}
        locale={{ emptyText: <Empty className="py-6" description={translate('dashboard', 'top_empty')} /> }}
        scroll={{ x: 640 }}
        pagination={{ pageSize: PERFORMANCE_PAGE_SIZE, hideOnSinglePage: true, showSizeChanger: false }}
      />
    </CompCard>
  );
}

function LowStock({ items }: { items: TypeDashboard['low_stock'] }) {
  return (
    <CompCard title={translate('dashboard', 'low_stock')}>
      {items.length === 0 ? <Empty description={translate('dashboard', 'low_stock_empty')} /> : null}
      <ul className="divide-y divide-(--app-border)">
        {items.map((item) => (
          <li key={`${item.product_id}-${item.variant_name}`} className="flex items-center gap-3 py-2.5 text-sm">
            <CompImage src={item.image_url} alt="" className="size-11 shrink-0 rounded-lg" />
            <Link
              to={`/products/${item.product_id}`}
              className="min-w-0 flex-1 text-(--app-text-strong) hover:text-(--app-primary)"
            >
              <span className="block truncate font-medium">{item.product_name}</span>
              <span className="text-xs text-(--app-text-muted)">{item.variant_name}</span>
            </Link>
            <CompStatus
              tone={item.stock === 0 ? 'danger' : 'warning'}
              label={
                item.stock === 0
                  ? translate('product', 'status_sold_out')
                  : translate('dashboard', 'stock_left', { count: item.stock })
              }
            />
          </li>
        ))}
      </ul>
    </CompCard>
  );
}
