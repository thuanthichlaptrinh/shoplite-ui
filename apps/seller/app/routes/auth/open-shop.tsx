import { loginPath, useLocale } from '@repo/shared';
import { CompButton, CompLocaleSwitch, CompLogo } from '@repo/ui';
import { LogOut, Store } from 'lucide-react';
import { Navigate, useNavigate } from 'react-router';
import { session } from '@/api/session';
import { CompShopForm } from '@/components/shop/comp-shop-form';
import { requireSeller } from '@/lib/auth/require-seller';
import { useSession } from '@/lib/auth/use-session';
import { translate } from '@/locales/translate';

export const clientLoader = requireSeller;

export default function OpenShopPage() {
  useLocale();
  const navigate = useNavigate();
  const { user } = useSession();

  // Signed out here or in another tab.
  if (!user) {
    return <Navigate replace to={loginPath('/')} />;
  }

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="flex items-center justify-between bg-(--app-bg-card) px-5 py-4 text-sm shadow-xs lg:px-20">
        <CompLogo tone="onSurface" showName="always" />
        <div className="flex items-center gap-3">
          <CompLocaleSwitch className="text-(--app-text-strong)" />
          <CompButton
            type="text"
            icon={<LogOut className="size-4" />}
            onClick={() => session.signOut().catch(() => undefined)}
          >
            {translate('nav', 'logout')}
          </CompButton>
        </div>
      </header>
      <main className="mx-auto w-full max-w-xl px-4 py-10">
        <div className="rounded-lg bg-(--app-bg-card) p-7 shadow-sm">
          <Store className="size-10 text-(--app-primary)" />
          <h1 className="pt-3 text-2xl font-medium">{translate('shop', 'open_title')}</h1>
          <p className="pt-1 pb-6 text-(--app-text-muted)">{translate('shop', 'open_hint')}</p>
          <CompShopForm shop={null} onDone={() => navigate('/')} />
        </div>
      </main>
    </div>
  );
}
