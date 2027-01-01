import { useLocale } from '@repo/shared';
import { CompLocaleSwitch, CompLogo, CompButton } from '@repo/ui';
import { Alert, Divider, Form, Input } from 'antd';
import { BarChart3, ClipboardCheck, PackagePlus, Store, UserPlus } from 'lucide-react';
import { useState } from 'react';
import { redirect, useNavigate } from 'react-router';
import { useSessionStore } from '@/lib/store/session-store';
import { translate, translateError } from '@/locales/translate';

const getPoints = () =>
  [
    { icon: PackagePlus, text: translate('login', 'point_products') },
    { icon: ClipboardCheck, text: translate('login', 'point_orders') },
    { icon: BarChart3, text: translate('login', 'point_reports') },
  ] as const;

const getSamples = () =>
  [
    {
      account: 'owner',
      icon: Store,
      title: translate('login', 'sample_owner'),
      hint: translate('login', 'sample_owner_hint'),
    },
    {
      account: 'newcomer',
      icon: UserPlus,
      title: translate('login', 'sample_new'),
      hint: translate('login', 'sample_new_hint'),
    },
  ] as const;

export function clientLoader() {
  return useSessionStore.getState().account ? redirect('/') : null;
}

export default function LoginPage() {
  useLocale();
  const navigate = useNavigate();
  const signIn = useSessionStore((state) => state.signIn);
  const [showNotReady, setShowNotReady] = useState(false);

  return (
    <div className="flex min-h-dvh flex-col bg-(--app-bg-card)">
      <header className="flex items-center justify-between border-b border-(--app-border) px-5 py-4 text-sm lg:px-20">
        <span className="flex items-center gap-3 text-(--app-text-strong)">
          <CompLogo tone="onSurface" showName="always" />
          <span className="hidden text-lg text-(--app-text-strong) sm:inline">
            {translate('common', 'seller_channel')}
          </span>
        </span>
        <CompLocaleSwitch />
      </header>
      <div className="flex flex-1 items-center justify-center gap-20 bg-linear-to-br from-(--app-primary-soft) to-(--app-bg-card) px-4 py-10">
        <section className="hidden max-w-md lg:block">
          <h1 className="pb-8 text-4xl leading-tight font-bold text-(--app-primary)">
            {translate('login', 'headline')}
          </h1>
          <ul className="flex flex-col gap-6">
            {getPoints().map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-4 text-base">
                <span className="rounded-full bg-(--app-bg-card) p-3 text-(--app-primary) shadow-sm">
                  <Icon className="size-6" />
                </span>
                {text}
              </li>
            ))}
          </ul>
        </section>
        <section className="w-full max-w-104 rounded-lg bg-(--app-bg-card) p-7 shadow-lg">
          <h2 className="pb-5 text-xl font-medium">{translate('login', 'title')}</h2>
          <Form layout="vertical" requiredMark={false} onFinish={() => setShowNotReady(true)}>
            <Form.Item
              name="email"
              label={translate('login', 'email')}
              rules={[
                { required: true, message: translateError('validation.required') },
                { type: 'email', message: translateError('validation.email') },
              ]}
            >
              <Input size="large" autoComplete="username" />
            </Form.Item>
            <Form.Item
              name="password"
              label={translate('login', 'password')}
              rules={[{ required: true, message: translateError('validation.required') }]}
            >
              <Input.Password size="large" autoComplete="current-password" />
            </Form.Item>
            {showNotReady ? (
              <Alert className="mb-4" showIcon type="info" title={translate('login', 'not_ready')} />
            ) : null}
            <CompButton block size="large" type="primary" htmlType="submit">
              {translate('login', 'submit')}
            </CompButton>
          </Form>
          <Divider plain>{translate('login', 'or_sample')}</Divider>
          <div className="flex flex-col gap-3">
            {getSamples().map(({ account, icon: Icon, title, hint }) => (
              <button
                key={account}
                type="button"
                onClick={() => {
                  signIn(account);
                  navigate('/');
                }}
                className="flex cursor-pointer items-center gap-4 rounded-md border border-(--app-border) p-3 text-left hover:border-(--app-primary)"
              >
                <Icon className="size-6 text-(--app-primary)" />
                <span>
                  <span className="block font-medium">{title}</span>
                  <span className="text-sm text-(--app-text-muted)">{hint}</span>
                </span>
              </button>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
