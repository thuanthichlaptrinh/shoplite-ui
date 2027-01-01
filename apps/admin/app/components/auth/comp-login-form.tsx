import type { LoginPayload } from '@repo/api';
import { useRevalidateOnLocale, CompButton } from '@repo/ui';
import { Alert, Form, Input } from 'antd';
import { translate, translateError } from '@/locales/translate';

type Props = {
  error: string | null;
  isLoading: boolean;
  onSubmit: (values: LoginPayload) => Promise<boolean>;
};

export function CompLoginForm({ error, isLoading, onSubmit }: Props) {
  const [form] = Form.useForm<LoginPayload>();
  useRevalidateOnLocale(form);

  const handleFinish = async (values: LoginPayload) => {
    if (!(await onSubmit(values))) {
      form.resetFields(['password']);
    }
  };

  return (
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
      {error ? <Alert className="mb-4" showIcon type="error" title={translateError(error)} /> : null}
      <CompButton block size="large" type="primary" htmlType="submit" loading={isLoading}>
        {translate('login', 'submit')}
      </CompButton>
    </Form>
  );
}
