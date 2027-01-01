import { loginPath } from '@repo/shared';
import { useQueryClient } from '@tanstack/react-query';
import { Dropdown } from 'antd';
import { ChevronDown, CircleUserRound, LogOut, ReceiptText } from 'lucide-react';
import { useEffect } from 'react';
import { Link, useLocation } from 'react-router';
import { session } from '@/api/session';
import { useSession } from '@/lib/auth/use-session';
import { useComingSoon } from '@/lib/hooks/ui/use-coming-soon';
import { translate } from '@/locales/translate';

const LINK = 'font-medium text-(--app-on-primary) hover:text-(--app-on-primary) hover:opacity-80';

/** Register and sign in, or the name of who is signed in. The page never waits for it. */
export function CompAccountMenu() {
  const { status, user } = useSession();
  const { pathname, search } = useLocation();
  const queryClient = useQueryClient();
  const showComingSoon = useComingSoon();

  useEffect(() => {
    // Without a connection the page simply stays as it is for a guest.
    session.restore().catch(() => undefined);
  }, []);

  if (status === 'unknown') {
    return <span className="w-32" />;
  }
  if (!user) {
    const login = loginPath(pathname + search);
    return (
      <>
        <Link to={login.replace('/login', '/register')} className={LINK}>
          {translate('header', 'register')}
        </Link>
        <Link to={login} className={LINK}>
          {translate('header', 'login')}
        </Link>
      </>
    );
  }

  const handleSignOut = async () => {
    await session.signOut().catch(() => undefined);
    // The next person on this computer must not see what this one has loaded.
    queryClient.clear();
  };

  return (
    <Dropdown
      trigger={['click']}
      menu={{
        items: [
          {
            key: 'orders',
            icon: <ReceiptText className="size-4" />,
            label: translate('header', 'my_orders'),
            onClick: showComingSoon,
          },
          {
            key: 'logout',
            icon: <LogOut className="size-4" />,
            label: translate('header', 'logout'),
            onClick: handleSignOut,
          },
        ],
      }}
    >
      <button type="button" className="flex cursor-pointer items-center gap-1 font-medium hover:opacity-80">
        <CircleUserRound className="size-4" />
        <span className="max-w-40 truncate">{user.full_name}</span>
        <ChevronDown className="size-3.5" />
      </button>
    </Dropdown>
  );
}
