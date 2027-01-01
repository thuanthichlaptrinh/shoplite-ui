import type { LoginPayload } from '@repo/api';
import { readReturnPath, useLocale } from '@repo/shared';
import { useRevalidateOnLocale, CompButton } from '@repo/ui';
import { Alert, Form, Input } from 'antd';
import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { session } from '@/api/session';
import { CompAuthCard } from '@/components/auth/comp-auth-card';
import { redirectSignedIn } from '@/lib/auth/redirect-signed-in';
import { getErrorMessage } from '@/lib/errors';
import { translate, translateError } from '@/locales/translate';

export const clientLoader = redirectSignedIn;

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
      await session.signIn(values);
      navigate(readReturnPath(search), { replace: true });
    } catch (cause) {
      setError(cause);
      form.resetFields(['password']);
      setIsLoading(false);
    }
  };

  return (
    <CompAuthCard
      title={translate('auth', 'login')}
      question={translate('auth', 'no_account')}
      link={{ to: `/register?${search}`, label: translate('auth', 'register') }}
    >
      <Form form={form} layout="vertical" requiredMark={false} onFinish={handleFinish}>
        <Form.Item
          name="email"
          label={translate('auth', 'email')}
          rules={[
            { required: true, message: translateError('validation.required') },
            { type: 'email', message: translateError('validation.email') },
          ]}
        >
          <Input size="large" autoComplete="username" />
        </Form.Item>
        <Form.Item
          name="password"
          label={translate('auth', 'password')}
          rules={[{ required: true, message: translateError('validation.required') }]}
        >
          <Input.Password size="large" autoComplete="current-password" />
        </Form.Item>
        {error ? <Alert className="mb-4" showIcon type="error" title={getErrorMessage(error)} /> : null}
        <CompButton block size="large" type="primary" htmlType="submit" loading={isLoading}>
          {translate('auth', 'login')}
        </CompButton>
      </Form>
    </CompAuthCard>
  );
}
