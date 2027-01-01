import { formatDate, formatNumber, formatPrice, percentChange } from '@repo/shared';
import { CompChange, CompIconAction, CompStatus } from '@repo/ui';
import type { TableColumnsType } from 'antd';
import { Lock, LockOpen, Package, Store } from 'lucide-react';
import { translate } from '@/locales/translate';
import type { TypeShopPerformance } from '@/types/type-dashboard';
import type { TypeShop, TypeShopStatus } from '@/types/type-shop';

const NOTE = 'pt-0.5 text-xs text-(--app-text-muted)';

const renderShop = ({ name, location }: { name: string; location: string }) => (
  <div className="flex items-center gap-3">
    <span className="rounded-lg bg-(--app-primary-soft) p-2.5 text-(--app-primary)">
      <Store className="size-5" />
    </span>
    <div>
      <p className="font-medium">{name}</p>
      <p className={NOTE}>{location}</p>
    </div>
  </div>
);

const renderStatus = (status: TypeShopStatus) => (
  <CompStatus tone={status === 'ACTIVE' ? 'success' : 'danger'} label={translate('shop', `status_${status}`)} />
);

type Options = {
  canModerate: boolean;
  canViewProducts: boolean;
  changingId: number | null;
  onViewProducts: (shop: TypeShop) => void;
  onChangeStatus: (shop: TypeShop) => void;
};

export function columnShops({
  canModerate,
  canViewProducts,
  changingId,
  onViewProducts,
  onChangeStatus,
}: Options): TableColumnsType<TypeShop> {
  return [
    { title: translate('shop', 'column_shop'), key: 'shop', render: (_, shop) => renderShop(shop) },
    { title: translate('shop', 'column_owner'), dataIndex: 'owner_email', width: 210 },
    {
      title: translate('shop', 'column_products'),
      dataIndex: 'product_count',
      width: 100,
      align: 'right',
      render: formatNumber,
    },
    {
      title: translate('shop', 'column_orders'),
      dataIndex: 'order_count',
      width: 110,
      align: 'right',
      render: formatNumber,
    },
    {
      title: translate('shop', 'column_revenue'),
      dataIndex: 'revenue',
      width: 150,
      align: 'right',
      render: formatPrice,
    },
    {
      title: translate('shop', 'column_status'),
      key: 'status',
      width: 150,
      render: (_, shop) => (
        <>
          {renderStatus(shop.status)}
          <p className={NOTE}>{translate('shop', 'opened_at', { date: formatDate(shop.created_at) })}</p>
        </>
      ),
    },
    {
      title: translate('category', 'actions'),
      key: 'actions',
      width: 110,
      render: (_, shop) => {
        const isActive = shop.status === 'ACTIVE';
        return (
          <div className="flex">
            {canViewProducts ? (
              <CompIconAction
                icon={Package}
                label={translate('shop', 'view_products')}
                target={shop.name}
                onClick={() => onViewProducts(shop)}
              />
            ) : null}
            {canModerate ? (
              <CompIconAction
                danger={isActive}
                icon={isActive ? Lock : LockOpen}
                label={translate('shop', isActive ? 'suspend' : 'activate')}
                target={shop.name}
                loading={shop.id === changingId}
                onClick={() => onChangeStatus(shop)}
              />
            ) : null}
          </div>
        );
      },
    },
  ];
}

const renderWithChange = (text: string, current: number, previous: number) => (
  <>
    <p className="font-medium">{text}</p>
    <p className="text-xs">
      <CompChange value={percentChange(current, previous)} />
    </p>
  </>
);

/** For the best sellers on the dashboard. */
export const columnShopPerformance = (): TableColumnsType<TypeShopPerformance> => [
  { title: translate('shop', 'column_shop'), key: 'shop', render: (_, shop) => renderShop(shop) },
  {
    title: translate('shop', 'column_orders'),
    dataIndex: 'orders',
    width: 130,
    sorter: (a, b) => a.orders - b.orders,
    render: (_, shop) => renderWithChange(formatNumber(shop.orders), shop.orders, shop.previous_orders),
  },
  {
    title: translate('shop', 'column_revenue'),
    dataIndex: 'revenue',
    width: 180,
    sorter: (a, b) => a.revenue - b.revenue,
    render: (_, shop) => renderWithChange(formatPrice(shop.revenue), shop.revenue, shop.previous_revenue),
  },
  { title: translate('shop', 'column_status'), dataIndex: 'status', width: 130, render: renderStatus },
];
