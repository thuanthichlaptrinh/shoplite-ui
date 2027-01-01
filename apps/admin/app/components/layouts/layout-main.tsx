import { loginPath, useLocale } from '@repo/shared';
import { CompAppShell, CompGlobalSearch, CompLocaleSwitch, CompModal } from '@repo/ui';
import { useQueryClient } from '@tanstack/react-query';
import { Alert, Avatar, Dropdown, Result, type MenuProps } from 'antd';
import { ChevronDown, KeyRound, LogOut, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { Navigate, Outlet, useLocation, useNavigate } from 'react-router';
import { session } from '@/api/session';
import { CompChangePasswordForm } from '@/components/auth/comp-change-password-form';
import { getNavigation } from '@/config/navigation';
import { findPage } from '@/config/page-access';
import { requireStaff } from '@/lib/auth/require-staff';
import { useCan, useSession } from '@/lib/auth/use-session';
import { translate } from '@/locales/translate';
import { env } from '@/schema/env';

export const clientLoader = requireStaff;

export default function LayoutMain() {
  useLocale();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { pathname, search } = useLocation();
  const { user } = useSession();
  const can = useCan();
  const [isPasswordOpen, setIsPasswordOpen] = useState(false);

  // The session ended, or the permissions were taken away, while a page was open.
  if (!user || user.must_change_password || user.permissions.length === 0) {
    return <Navigate replace to={loginPath(pathname + search)} />;
  }

  const page = findPage(pathname);
  const isAllowed = !page || can(page.permission);

  const handleSignOut = async () => {
    await session.signOut().catch(() => undefined);
    // The next person on this computer must not see what this one has loaded.
    queryClient.clear();
    navigate('/login', { replace: true });
  };

  const accountMenu: MenuProps = {
    items: [
      {
        key: 'password',
        icon: <KeyRound className="size-4" />,
        label: translate('nav', 'change_password'),
        onClick: () => setIsPasswordOpen(true),
      },
      {
        key: 'logout',
        icon: <LogOut className="size-4" />,
        label: translate('nav', 'logout'),
        onClick: handleSignOut,
      },
    ],
  };

  const searchTargets = (keyword: string, query: string) => [
    ...(can('shop.view') ? [{ path: `/shops?${query}`, label: translate('nav', 'search_in_shops', { keyword }) }] : []),
    ...(can('product.view')
      ? [{ path: `/products?${query}`, label: translate('nav', 'search_in_products', { keyword }) }]
      : []),
  ];

  return (
    <CompAppShell
      groups={getNavigation(pathname, can)}
      labels={{
        openMenu: translate('nav', 'menu'),
        collapse: translate('nav', 'collapse'),
        expand: translate('nav', 'expand'),
      }}
      search={
        can('shop.view') || can('product.view') ? (
          <CompGlobalSearch placeholder={translate('nav', 'search')} getTargets={searchTargets} />
        ) : null
      }
      actions={
        <div className="flex shrink-0 items-center gap-3 text-sm sm:gap-5">
          <CompLocaleSwitch />
          <Dropdown menu={accountMenu} trigger={['click']}>
            <button
              type="button"
              aria-label={user.full_name}
              className="flex cursor-pointer items-center gap-2.5 border-(--app-border) text-left sm:border-l sm:pl-5"
            >
              <Avatar size={36} className="bg-(--app-primary-soft)! text-(--app-primary)!" icon={<ShieldCheck />} />
              <span className="hidden max-w-44 md:block">
                <span className="block truncate font-medium">{user.full_name}</span>
                <span className="block truncate text-xs text-(--app-text-muted)">{user.email}</span>
              </span>
              <ChevronDown className="hidden size-4 text-(--app-text-muted) sm:block" />
            </button>
          </Dropdown>
        </div>
      }
    >
      {env.VITE_USE_API ? null : <Alert closable type="info" title={translate('common', 'sample_data')} />}
      {isAllowed ? (
        <Outlet />
      ) : (
        <Result
          status="403"
          title={translate('common', 'no_access')}
          subTitle={translate('common', 'no_access_hint')}
        />
      )}
      <CompModal
        destroyOnHidden
        open={isPasswordOpen}
        footer={null}
        title={translate('nav', 'change_password')}
        onCancel={() => setIsPasswordOpen(false)}
      >
        <CompChangePasswordForm onDone={() => setIsPasswordOpen(false)} />
      </CompModal>
    </CompAppShell>
  );
}
