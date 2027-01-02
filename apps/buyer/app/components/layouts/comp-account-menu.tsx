import { CompButton } from '@repo/ui';
import { loginPath } from '@repo/shared';
import { Dropdown, type MenuProps } from 'antd';
import { ChevronDown, CircleUserRound, LogIn, LogOut, ReceiptText, UserPlus } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router';
import { session } from '@/api/session';
import { useSession } from '@/lib/auth/use-session';
import { useComingSoon } from '@/lib/hooks/ui/use-coming-soon';
import { translate } from '@/locales/translate';

const LINK = 'font-medium text-(--app-on-primary) hover:text-(--app-on-primary) hover:opacity-80';

type CompAccountMenuProps = {
  /** `icon` is one button that opens a menu, for screens without room for the words. */
  variant: 'text' | 'icon';
};

/** Register and sign in, or the name of who is signed in. The page never waits for it. */
export function CompAccountMenu({ variant }: CompAccountMenuProps) {
  const { status, user } = useSession();
  const { pathname, search } = useLocation();
  const showComingSoon = useComingSoon();
  const [isOffline, setIsOffline] = useState(false);

  useEffect(() => {
    // Without a connection nobody knows who this is, so the page is the one a guest sees.
    session.restore().catch(() => setIsOffline(true));
  }, []);

  const login = loginPath(pathname + search);
  const register = login.replace('/login', '/register');
  const isKnown = status !== 'unknown' || isOffline;

  const userItems: MenuProps['items'] = [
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
      onClick: () => void session.signOut().catch(() => undefined),
    },
  ];

  if (variant === 'icon') {
    const guestItems: MenuProps['items'] = [
      {
        key: 'login',
        icon: <LogIn className="size-4" />,
        label: <Link to={login}>{translate('header', 'login')}</Link>,
      },
      {
        key: 'register',
        icon: <UserPlus className="size-4" />,
        label: <Link to={register}>{translate('header', 'register')}</Link>,
      },
    ];
    const items = user ? [{ key: 'name', label: user.full_name, disabled: true }, ...userItems] : guestItems;
    return (
      <Dropdown trigger={['click']} placement="bottomRight" disabled={!isKnown} menu={{ items }}>
        <CompButton
          type="text"
          className="text-(--app-on-primary)!"
          aria-label={translate('header', 'account')}
          icon={<CircleUserRound className="size-7" />}
        />
      </Dropdown>
    );
  }

  if (!isKnown) {
    return <span className="w-32" />;
  }
  if (!user) {
    return (
      <>
        <Link to={register} className={LINK}>
          {translate('header', 'register')}
        </Link>
        <Link to={login} className={LINK}>
          {translate('header', 'login')}
        </Link>
      </>
    );
  }
  return (
    <Dropdown trigger={['click']} menu={{ items: userItems }}>
      <button type="button" className="flex cursor-pointer items-center gap-1 font-medium hover:opacity-80">
        <CircleUserRound className="size-4" />
        <span className="max-w-40 truncate">{user.full_name}</span>
        <ChevronDown className="size-3.5" />
      </button>
    </Dropdown>
  );
}
