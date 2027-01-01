import type { ShellNavGroup } from '@repo/ui';
import { CircleX, ClipboardList, Clock, LayoutDashboard, Package, PackagePlus, Store, Truck } from 'lucide-react';
import { translate } from '@/locales/translate';
import type { TypeOrderStatus } from '@/types/type-order';

/** `current` is the path, followed by ?status= on the order list, where each status is an entry of its own. */
export function getNavigation(
  current: string,
  counts: Partial<Record<TypeOrderStatus, number>> | undefined,
): ShellNavGroup[] {
  const orderEntry = (status: TypeOrderStatus) => `/orders?status=${status}`;
  const groups = [
    { items: [{ to: '/', label: translate('nav', 'dashboard'), icon: LayoutDashboard }] },
    {
      label: translate('nav', 'group_sales'),
      items: [
        { to: '/orders', label: translate('nav', 'order_list'), icon: ClipboardList },
        {
          to: orderEntry('PENDING_CONFIRMATION'),
          label: translate('nav', 'order_pending'),
          icon: Clock,
          count: counts?.PENDING_CONFIRMATION,
        },
        {
          to: orderEntry('PROCESSING'),
          label: translate('nav', 'order_processing'),
          icon: Truck,
          count: counts?.PROCESSING,
        },
        { to: orderEntry('CANCELLED'), label: translate('nav', 'order_cancelled'), icon: CircleX },
      ],
    },
    {
      label: translate('nav', 'group_products'),
      items: [
        { to: '/products', label: translate('nav', 'product_list'), icon: Package },
        { to: '/products/new', label: translate('nav', 'product_create'), icon: PackagePlus },
      ],
    },
    {
      label: translate('nav', 'group_shop'),
      items: [{ to: '/shop', label: translate('nav', 'shop_profile'), icon: Store }],
    },
  ];
  return groups.map((group) => ({
    ...group,
    items: group.items.map((item) => ({ ...item, active: item.to === current })),
  }));
}
