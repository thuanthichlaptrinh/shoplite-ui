import { Button, Result, Spin } from 'antd';
import type { ReactNode } from 'react';
import { Links, Meta, Outlet, Scripts, ScrollRestoration } from 'react-router';
import './app.css';
import { AntdProvider } from '@/lib/providers/antd-provider';
import { QueryProvider } from '@/lib/providers/query-provider';
import { translate, translateError } from '@/locales/translate';

export function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="vi">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>{translate('common', 'app_name')}</title>
        <Meta />
        <Links />
      </head>
      <body className="min-h-dvh bg-(--app-bg-body)">
        <QueryProvider>
          <AntdProvider>{children}</AntdProvider>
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
      extra={<Button onClick={() => window.location.reload()}>{translate('common', 'retry')}</Button>}
    />
  );
}
