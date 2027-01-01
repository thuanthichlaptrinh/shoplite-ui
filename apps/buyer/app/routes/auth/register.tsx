import { ApiError, type RegisterPayload } from '@repo/api';
import { readReturnPath, useLocale } from '@repo/shared';
import { useRevalidateOnLocale } from '@repo/ui';
import { App, Button, Form, Input } from 'antd';
import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { session } from '@/api/session';
import { CompAuthCard } from '@/components/auth/comp-auth-card';
import { redirectSignedIn } from '@/lib/auth/redirect-signed-in';
import { applyFormError, getErrorMessage } from '@/lib/errors';
import { translate, translateError } from '@/locales/translate';

export const clientLoader = redirectSignedIn;

const FIELDS = ['full_name', 'email', 'password'] as const;
const NAME_MAX_LENGTH = 100;
const EMAIL_MAX_LENGTH = 254;
const PASSWORD_MIN_LENGTH = 8;
const PASSWORD_MAX_LENGTH = 72;

export default function RegisterPage() {
  useLocale();
  const { message } = App.useApp();
  const navigate = useNavigate();
  const [search] = useSearchParams();
  const [form] = Form.useForm<RegisterPayload>();
  const [isLoading, setIsLoading] = useState(false);
  useRevalidateOnLocale(form);
  const required = { required: true, message: translateError('validation.required') };

  const handleFinish = async (values: RegisterPayload) => {
    setIsLoading(true);
    try {
      await session.register(values);
      message.success(translate('auth', 'registered'));
      navigate(readReturnPath(search), { replace: true });
    } catch (error) {
      const isTaken = error instanceof ApiError && error.details.some(({ rule }) => rule === 'unique');
      if (isTaken) {
        form.setFields([{ name: 'email', errors: [translate('auth', 'email_taken')] }]);
      } else if (!applyFormError(form, error, FIELDS)) {
        message.error(getErrorMessage(error));
      }
      setIsLoading(false);
    }
  };

  return (
    <CompAuthCard
      title={translate('auth', 'register')}
      question={translate('auth', 'has_account')}
      link={{ to: `/login?${search}`, label: translate('auth', 'login') }}
    >
      <Form form={form} layout="vertical" requiredMark={false} onFinish={handleFinish}>
        <Form.Item name="full_name" label={translate('auth', 'full_name')} rules={[{ ...required, whitespace: true }]}>
          <Input size="large" maxLength={NAME_MAX_LENGTH} autoComplete="name" />
        </Form.Item>
        <Form.Item
          name="email"
          label={translate('auth', 'email')}
          rules={[required, { type: 'email', message: translateError('validation.email') }]}
        >
          <Input size="large" maxLength={EMAIL_MAX_LENGTH} autoComplete="email" />
        </Form.Item>
        <Form.Item
          name="password"
          label={translate('auth', 'password')}
          extra={translate('auth', 'password_hint')}
          rules={[required, { min: PASSWORD_MIN_LENGTH, message: translateError('validation.min_length') }]}
        >
          <Input.Password size="large" maxLength={PASSWORD_MAX_LENGTH} autoComplete="new-password" />
        </Form.Item>
        <Button block size="large" type="primary" htmlType="submit" loading={isLoading}>
          {translate('auth', 'register')}
        </Button>
      </Form>
    </CompAuthCard>
  );
}
