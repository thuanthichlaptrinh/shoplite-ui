import { CompLocaleSwitch, CompLogo } from '@repo/ui';
import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { translate } from '@/locales/translate';

type Props = { title: string; children: ReactNode; question: string; link: { to: string; label: string } };

/** Frame of the sign-in and register pages. */
export function CompAuthCard({ title, children, question, link }: Props) {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="flex items-center justify-between bg-(--app-bg-card) px-5 py-4 text-sm shadow-sm lg:px-10">
        <Link
          to="/"
          aria-label={translate('common', 'app_name')}
          className="text-(--app-text-strong) hover:text-(--app-text-strong)"
        >
          <CompLogo tone="onSurface" size="small" showName="always" />
        </Link>
        <CompLocaleSwitch />
      </header>
      <main className="flex flex-1 items-center justify-center bg-linear-to-br from-(--app-primary) to-(--app-primary-dark) px-4 py-10">
        <section className="w-full max-w-104 rounded-sm bg-(--app-bg-card) p-7 shadow-lg">
          <h1 className="pb-5 text-xl font-medium">{title}</h1>
          {children}
          <p className="pt-5 text-center text-(--app-text-muted)">
            {question}{' '}
            <Link to={link.to} className="font-medium text-(--app-primary) hover:text-(--app-primary-dark)">
              {link.label}
            </Link>
          </p>
        </section>
      </main>
    </div>
  );
}
