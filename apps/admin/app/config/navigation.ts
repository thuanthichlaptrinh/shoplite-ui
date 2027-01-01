import type { ShellNavGroup } from '@repo/ui';
import { KeyRound, LayoutDashboard, LayoutGrid, Package, Store, Users } from 'lucide-react';
import { findPage } from '@/config/page-access';
import { translate } from '@/locales/translate';
import type { TypePermission } from '@/types/type-role';

/** Leaves out what the signed-in person may not see. */
export function getNavigation(current: string, can: (permission: TypePermission) => boolean): ShellNavGroup[] {
  const groups = [
    { items: [{ to: '/', label: translate('dashboard', 'title'), icon: LayoutDashboard }] },
    {
      label: translate('nav', 'group_sellers'),
      items: [{ to: '/shops', label: translate('shop', 'title'), icon: Store }],
    },
    {
      label: translate('nav', 'group_catalog'),
      items: [
        { to: '/categories', label: translate('category', 'title'), icon: LayoutGrid },
        { to: '/products', label: translate('product', 'title'), icon: Package },
      ],
    },
    {
      label: translate('nav', 'group_staff'),
      items: [
        { to: '/users', label: translate('user', 'title'), icon: Users },
        { to: '/roles', label: translate('role', 'title'), icon: KeyRound },
      ],
    },
  ];
  const currentPage = findPage(current)?.path;

  return groups
    .map((group) => ({
      ...group,
      items: group.items
        .filter(({ to }) => can(findPage(to)!.permission))
        .map((item) => ({ ...item, active: item.to === currentPage })),
    }))
    .filter((group) => group.items.length > 0);
}
