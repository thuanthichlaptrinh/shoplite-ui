import { cn } from '@repo/shared';
import { Bell, CircleHelp } from 'lucide-react';
import { CompLocaleSwitch, CompLogo } from '@repo/ui';
import { Link, useSearchParams } from 'react-router';
import { CompAccountMenu } from '@/components/layouts/comp-account-menu';
import { CompCartPopover } from '@/components/layouts/comp-cart-popover';
import { CompSearchBox } from '@/components/layouts/comp-search-box';
import { SELLER_URL } from '@/config/urls';
import { useComingSoon } from '@/lib/hooks/ui/use-coming-soon';
import { translate } from '@/locales/translate';

const TOP_BUTTON = 'flex cursor-pointer items-center gap-1 hover:opacity-80';

export function CompHeader() {
  const showComingSoon = useComingSoon();
  const keyword = useSearchParams()[0].get('keyword') ?? '';

  return (
    <header className="sticky top-0 z-20 bg-linear-to-b from-(--app-primary) to-(--app-primary-dark) text-(--app-on-primary)">
      <div className="mx-auto max-w-300 px-4 xl:px-0">
        <div className="hidden h-8 items-center justify-between text-xs lg:flex">
          <div className="flex items-center gap-4">
            <a href={SELLER_URL} className={cn(TOP_BUTTON, 'text-(--app-on-primary) hover:text-(--app-on-primary)')}>
              {translate('header', 'seller_channel')}
            </a>
            <span className="opacity-80">{translate('header', 'about')}</span>
          </div>
          <div className="flex items-center gap-4">
            <button type="button" className={TOP_BUTTON} onClick={showComingSoon}>
              <Bell className="size-4" />
              {translate('header', 'notifications')}
            </button>
            <button type="button" className={TOP_BUTTON} onClick={showComingSoon}>
              <CircleHelp className="size-4" />
              {translate('header', 'support')}
            </button>
            <CompLocaleSwitch />
            <CompAccountMenu variant="text" />
          </div>
        </div>
        <div className="flex items-center gap-3 py-3 lg:items-start lg:gap-10 lg:pt-4 lg:pb-2">
          <Link
            to="/"
            aria-label={translate('common', 'app_name')}
            className="text-(--app-on-primary) hover:text-(--app-on-primary)"
          >
            <CompLogo />
          </Link>
          <CompSearchBox key={keyword} initialKeyword={keyword} />
          <CompCartPopover />
          <div className="lg:hidden">
            <CompAccountMenu variant="icon" />
          </div>
        </div>
      </div>
    </header>
  );
}
