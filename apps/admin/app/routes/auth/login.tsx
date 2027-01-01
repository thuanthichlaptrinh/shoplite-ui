import { ApiError, type AuthMe, type LoginPayload } from '@repo/api';
import { readReturnPath, useLocale } from '@repo/shared';
import { CompLocaleSwitch, CompLogo } from '@repo/ui';
import { Divider } from 'antd';
import { Headset, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { redirect, useNavigate, useSearchParams } from 'react-router';
import { session } from '@/api/session';
import { CompChangePasswordForm } from '@/components/auth/comp-change-password-form';
import { CompLoginForm } from '@/components/auth/comp-login-form';
import { findFirstPage, findPage } from '@/config/page-access';
import { SAMPLE_ACCOUNTS, SAMPLE_PASSWORD } from '@/config/sample-accounts';
import { useSession } from '@/lib/auth/use-session';
import { translate } from '@/locales/translate';
import { env } from '@/schema/env';

const SAMPLE_ICONS = { super_admin: ShieldCheck, support: Headset };

/** The page they wanted, if they may see it, otherwise the first one they may. */
function landingPath({ permissions }: AuthMe, search: URLSearchParams): string {
  const wanted = readReturnPath(search);
  const page = findPage(new URL(wanted, window.location.origin).pathname);
  return page && permissions.includes(page.permission) ? wanted : (findFirstPage(permissions) ?? '/');
}

export async function clientLoader({ request }: { request: Request }) {
  const { user } = await session.restore();
  const isReady = user && !user.must_change_password && user.permissions.length > 0;
  return isReady ? redirect(landingPath(user, new URL(request.url).searchParams)) : null;
}

export default function LoginPage() {
  useLocale();
  const navigate = useNavigate();
  const [search] = useSearchParams();
  const { user } = useSession();
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const mustChange = user?.must_change_password ?? false;

  const enter = (me: AuthMe) => navigate(landingPath(me, search), { replace: true });

  const signIn = async (payload: LoginPayload): Promise<boolean> => {
    setIsLoading(true);
    setError(null);
    try {
      const me = await session.signIn(payload);
      if (me.permissions.length === 0) {
        await session.signOut().catch(() => undefined);
        setError('admin_only');
        return false;
      }
      if (!me.must_change_password) {
        enter(me);
      }
      return true;
    } catch (cause) {
      setError(cause instanceof ApiError ? cause.code : 'unknown');
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-dvh flex-col bg-linear-to-br from-(--app-primary-soft) to-(--app-bg-card)">
      <header className="flex items-center justify-between px-5 py-4 text-sm text-(--app-text-strong) lg:px-10">
        <CompLogo tone="onSurface" size="small" showName="always" />
        <CompLocaleSwitch />
      </header>
      <main className="flex flex-1 items-center justify-center px-4 py-10">
        <section className="w-full max-w-104 rounded-lg bg-(--app-bg-card) p-7 shadow-lg">
          <h1 className="pb-5 text-xl font-medium">{translate('login', mustChange ? 'change_title' : 'title')}</h1>
          {mustChange ? (
            <>
              <p className="pb-4">{translate('login', 'change_hint')}</p>
              <CompChangePasswordForm
                isTemporary
                onDone={() => {
                  const { user: me } = session.getState();
                  if (me) {
                    enter(me);
                  }
                }}
              />
            </>
          ) : (
            <CompLoginForm error={error} isLoading={isLoading} onSubmit={signIn} />
          )}
          {env.VITE_USE_API || mustChange ? null : (
            <>
              <Divider plain>{translate('login', 'or_sample')}</Divider>
              <div className="flex flex-col gap-3">
                {SAMPLE_ACCOUNTS.map(({ email, key }) => {
                  const Icon = SAMPLE_ICONS[key];
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => signIn({ email, password: SAMPLE_PASSWORD })}
                      className="flex cursor-pointer items-center gap-4 rounded-md border border-(--app-border) p-3 text-left hover:border-(--app-primary)"
                    >
                      <Icon className="size-6 text-(--app-primary)" />
                      <span>
                        <span className="block font-medium">{translate('login', `sample_${key}`)}</span>
                        <span className="text-sm text-(--app-text-muted)">
                          {translate('login', `sample_${key}_hint`)}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </section>
      </main>
    </div>
  );
}
