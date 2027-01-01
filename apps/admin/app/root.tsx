import { useLocale } from '@repo/shared';
import { AntdProvider, FONT_PRELOADS, QueryProvider, CompButton } from '@repo/ui';
import { Result, Spin } from 'antd';
import type { ReactNode } from 'react';
import { Links, Meta, Outlet, Scripts, ScrollRestoration } from 'react-router';
import './app.css';
import { antdTheme } from '@/config/antd-config';
import { translate, translateError } from '@/locales/translate';

export function Layout({ children }: { children: ReactNode }) {
  const locale = useLocale();

  return (
    <html lang={locale} suppressHydrationWarning>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title suppressHydrationWarning>{translate('common', 'app_name')}</title>
        {FONT_PRELOADS.map((href) => (
          <link key={href} rel="preload" href={href} as="font" type="font/woff2" crossOrigin="anonymous" />
        ))}
        <Meta />
        <Links />
      </head>
      <body className="min-h-dvh bg-(--app-bg-body)">
        <QueryProvider>
          <AntdProvider theme={antdTheme}>{children}</AntdProvider>
        </QueryProvider>
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function Root() {
  return <Outlet />;
}

export function HydrateFallback() {
  return <Spin className="block! py-24 text-center" />;
}

export function ErrorBoundary() {
  return (
    <Result
      status="error"
      title={translateError('unknown')}
      extra={<CompButton onClick={() => window.location.reload()}>{translate('common', 'retry')}</CompButton>}
    />
  );
}
