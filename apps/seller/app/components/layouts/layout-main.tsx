import { loginPath, useLocale } from '@repo/shared';
import { CompAppShell, CompGlobalSearch, CompLocaleSwitch, CompButton } from '@repo/ui';
import { Alert, Avatar, Dropdown, Tooltip, type MenuProps } from 'antd';
import { ChevronDown, ExternalLink, LogOut, Plus, Store } from 'lucide-react';
import { Link, Navigate, Outlet, useLocation, useNavigate } from 'react-router';
import { session } from '@/api/session';
import { getNavigation } from '@/config/navigation';
import { BUYER_URL } from '@/config/urls';
import { requireSeller } from '@/lib/auth/require-seller';
import { useSession } from '@/lib/auth/use-session';
import { useOrderSummary } from '@/lib/hooks/order/use-order-summary';
import { useShop } from '@/lib/hooks/shop/use-shop';
import { translate } from '@/locales/translate';

export const clientLoader = requireSeller;

function useCurrentEntry(): string {
  const { pathname, search } = useLocation();
  const status = new URLSearchParams(search).get('status');
  return pathname === '/orders' && status ? `/orders?status=${status}` : pathname;
}

export default function LayoutMain() {
  useLocale();
  const navigate = useNavigate();
  const { pathname, search } = useLocation();
  const { user } = useSession();
  const shop = useShop().data?.data;
  const counts = useOrderSummary().data?.data;
  const current = useCurrentEntry();

  // The session ended while a page was open.
  if (!user) {
    return <Navigate replace to={loginPath(pathname + search)} />;
  }

  const handleSignOut = async () => {
    await session.signOut().catch(() => undefined);
    navigate('/login', { replace: true });
  };

  const accountMenu: MenuProps = {
    items: [
      {
        key: 'site',
        icon: <ExternalLink className="size-4" />,
        label: <a href={BUYER_URL}>{translate('nav', 'view_site')}</a>,
      },
      {
        key: 'logout',
        icon: <LogOut className="size-4" />,
        label: translate('nav', 'logout'),
        onClick: handleSignOut,
      },
    ],
  };

  return (
    <CompAppShell
      groups={getNavigation(current, counts)}
      context={shop ? { icon: Store, title: shop.name, subtitle: shop.location, to: '/shop' } : undefined}
      labels={{
        openMenu: translate('nav', 'menu'),
        collapse: translate('nav', 'collapse'),
        expand: translate('nav', 'expand'),
      }}
      search={
        <CompGlobalSearch
          placeholder={translate('nav', 'search')}
          getTargets={(keyword, query) => [
            { path: `/orders?${query}`, label: translate('nav', 'search_in_orders', { keyword }) },
            { path: `/products?${query}`, label: translate('nav', 'search_in_products', { keyword }) },
          ]}
        />
      }
      actions={
        <div className="flex shrink-0 items-center gap-3 text-sm sm:gap-5">
          <Tooltip title={translate('product', 'create')}>
            <Link to="/products/new" aria-label={translate('product', 'create')}>
              <CompButton type="primary" shape="circle" tabIndex={-1} icon={<Plus className="size-5" />} />
            </Link>
          </Tooltip>
          <CompLocaleSwitch />
          <Dropdown menu={accountMenu} trigger={['click']}>
            <button
              type="button"
              aria-label={shop?.name}
              className="flex cursor-pointer items-center gap-2.5 border-(--app-border) text-left sm:border-l sm:pl-5"
            >
              <Avatar size={36} className="bg-(--app-primary-soft)! text-(--app-primary)!" icon={<Store />} />
              <span className="hidden max-w-36 md:block">
                <span className="block truncate font-medium">{shop?.name}</span>
                <span className="block text-xs text-(--app-text-muted)">{translate('common', 'seller_channel')}</span>
              </span>
              <ChevronDown className="hidden size-4 text-(--app-text-muted) sm:block" />
            </button>
          </Dropdown>
        </div>
      }
    >
      <Alert closable type="info" title={translate('common', 'sample_data')} />
      {shop?.status === 'SUSPENDED' ? (
        <Alert
          showIcon
          type="error"
          title={translate('shop', 'suspended')}
          description={translate('shop', 'suspended_hint')}
        />
      ) : null}
      <Outlet />
    </CompAppShell>
  );
}
