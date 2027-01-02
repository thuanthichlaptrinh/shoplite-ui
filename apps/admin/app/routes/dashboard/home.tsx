import { formatNumber, formatPrice, percentChange, useLocale } from '@repo/shared';
import {
  CompCard,
  CompChange,
  CompCountCards,
  CompPageHeader,
  CompSalesPanel,
  CompTipBanner,
  type CountCard,
  type SalesMetric,
  CompLoadError,
  CompTable,
} from '@repo/ui';
import { Input, Segmented, Skeleton } from 'antd';
import { ClipboardList, LayoutGrid, Package, Search, Store } from 'lucide-react';
import { useState } from 'react';
import { CompSampleNotice } from '@/components/common/comp-sample-notice';
import { columnShopPerformance } from '@/components/tables/columns/column-shop';
import { FEATURES } from '@/config/features';
import { useDashboard } from '@/lib/hooks/dashboard/use-dashboard';
import { translate } from '@/locales/translate';
import type { TypeDashboard } from '@/types/type-dashboard';
import type { TypeProductTab } from '@/types/type-product';

const TOP_SHOPS_PAGE_SIZE = 6;

const getPeriods = () => [
  { value: 7, label: translate('dashboard', 'last_7') },
  { value: 14, label: translate('dashboard', 'last_14') },
];

const getTip = (newShops: number) =>
  newShops > 0
    ? {
        title: translate('dashboard', 'tip_shops', { count: newShops }),
        text: translate('dashboard', 'tip_shops_text'),
        actionLabel: translate('dashboard', 'tip_shops_action'),
        to: '/shops',
      }
    : {
        title: translate('dashboard', 'tip_products'),
        text: translate('dashboard', 'tip_products_text'),
        actionLabel: translate('dashboard', 'tip_products_action'),
        to: '/products',
      };

/** No link until the product list can tell them apart. */
const toProducts = (tab: TypeProductTab) => (FEATURES.marketplace ? `/products?tab=${tab}` : undefined);

const getCards = ({ counts }: TypeDashboard): CountCard[] => [
  {
    title: translate('dashboard', 'card_orders'),
    icon: ClipboardList,
    items: [
      { label: translate('dashboard', 'to_confirm'), count: counts.orders_to_confirm },
      { label: translate('dashboard', 'shipping'), count: counts.orders_shipping },
    ],
  },
  {
    title: translate('dashboard', 'card_shops'),
    icon: Store,
    items: [
      { label: translate('dashboard', 'active'), count: counts.shops_active, to: '/shops?status=ACTIVE' },
      { label: translate('dashboard', 'suspended'), count: counts.shops_suspended, to: '/shops?status=SUSPENDED' },
    ],
  },
  {
    title: translate('dashboard', 'card_products'),
    icon: Package,
    items: [
      { label: translate('dashboard', 'visible'), count: counts.products_visible, to: toProducts('visible') },
      { label: translate('dashboard', 'hidden'), count: counts.products_hidden, to: toProducts('hidden') },
    ],
  },
  {
    title: translate('dashboard', 'card_categories'),
    icon: LayoutGrid,
    items: [
      { label: translate('dashboard', 'root'), count: counts.categories_root, to: '/categories' },
      { label: translate('dashboard', 'child'), count: counts.categories_child, to: '/categories' },
    ],
  },
];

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
      <CompSampleNotice />
      {data ? (
        <>
          <CompTipBanner {...getTip(data.new_shops)} />
          <CompCountCards cards={getCards(data)} />
          <Sales data={data} />
          <TopShops shops={data.shops} />
        </>
      ) : (
        <Skeleton active className="min-h-dvh" paragraph={{ rows: 14 }} />
      )}
    </>
  );
}

function Sales({ data: { current, previous, days } }: { data: TypeDashboard }) {
  const averageOf = ({ revenue, orders }: TypeDashboard['current']) => (orders > 0 ? Math.round(revenue / orders) : 0);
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
      label: translate('dashboard', 'new_buyers'),
      value: formatNumber(current.new_buyers),
      change: <CompChange value={percentChange(current.new_buyers, previous.new_buyers)} />,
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
      days={days}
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

function TopShops({ shops }: { shops: TypeDashboard['shops'] }) {
  const [keyword, setKeyword] = useState('');
  const needle = keyword.trim().toLowerCase();

  return (
    <CompCard
      title={translate('dashboard', 'top_shops')}
      extra={
        <Input
          allowClear
          variant="filled"
          className="w-56"
          value={keyword}
          prefix={<Search className="size-4 text-(--app-text-muted)" />}
          placeholder={translate('dashboard', 'top_shops_search')}
          aria-label={translate('dashboard', 'top_shops_search')}
          onChange={(event) => setKeyword(event.target.value)}
        />
      }
    >
      <CompTable
        columns={columnShopPerformance()}
        dataSource={shops.filter((shop) => shop.name.toLowerCase().includes(needle))}
        emptyText={translate('shop', 'empty')}
        minWidth={720}
        rowsPerPage={TOP_SHOPS_PAGE_SIZE}
      />
    </CompCard>
  );
}
