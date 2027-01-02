import { ApiError, type LoginPayload } from '@repo/api';
import { readReturnPath, useLocale } from '@repo/shared';
import { CompLocaleSwitch, CompLogo, CompButton, useRevalidateOnLocale } from '@repo/ui';
import { Alert, Form, Input } from 'antd';
import { BarChart3, ClipboardCheck, PackagePlus } from 'lucide-react';
import { useState } from 'react';
import { redirect, useNavigate, useSearchParams } from 'react-router';
import { session } from '@/api/session';
import { BUYER_URL } from '@/config/urls';
import { getErrorMessage } from '@/lib/errors';
import { translate, translateError } from '@/locales/translate';

const getPoints = () =>
  [
    { icon: PackagePlus, text: translate('login', 'point_products') },
    { icon: ClipboardCheck, text: translate('login', 'point_orders') },
    { icon: BarChart3, text: translate('login', 'point_reports') },
  ] as const;

export async function clientLoader({ request }: { request: Request }) {
  const { user } = await session.restore();
  return user && !user.must_change_password ? redirect(readReturnPath(new URL(request.url).searchParams)) : null;
}

export default function LoginPage() {
  useLocale();
  const navigate = useNavigate();
  const [search] = useSearchParams();
  const [form] = Form.useForm<LoginPayload>();
  const [error, setError] = useState<unknown>(null);
  const [isLoading, setIsLoading] = useState(false);
  useRevalidateOnLocale(form);

  const handleFinish = async (values: LoginPayload) => {
    setIsLoading(true);
    setError(null);
    try {
      const user = await session.signIn(values);
      if (user.must_change_password) {
        await session.signOut().catch(() => undefined);
        throw new ApiError(403, 'PASSWORD_CHANGE_REQUIRED');
      }
      navigate(readReturnPath(search), { replace: true });
    } catch (cause) {
      setError(cause);
      form.resetFields(['password']);
      setIsLoading(false);
    }
  };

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
          <Form form={form} layout="vertical" requiredMark={false} onFinish={handleFinish}>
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
            {error ? <Alert className="mb-4" showIcon type="error" title={getErrorMessage(error)} /> : null}
            <CompButton block size="large" type="primary" htmlType="submit" loading={isLoading}>
              {translate('login', 'submit')}
            </CompButton>
          </Form>
          <p className="pt-5 text-center text-(--app-text-muted)">
            {translate('login', 'no_account')}{' '}
            <a href={`${BUYER_URL}/register`} className="font-medium text-(--app-primary)">
              {translate('login', 'register')}
            </a>
          </p>
        </section>
      </div>
    </div>
  );
}
