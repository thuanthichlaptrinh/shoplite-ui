import { PASSWORD_MIN_LENGTH, PASSWORD_MAX_LENGTH } from '@repo/shared';
import type { ChangePasswordPayload } from '@repo/api';
import { useRevalidateOnLocale, CompButton } from '@repo/ui';
import { App, Form, Input } from 'antd';
import { useState } from 'react';
import { session } from '@/api/session';
import { applyFormError, getErrorMessage } from '@/lib/errors';
import { translate, translateError } from '@/locales/translate';

const FIELDS = ['current_password', 'new_password'] as const;

type Props = {
  /** The current password is the temporary one that somebody else chose. */
  isTemporary?: boolean;
  onDone: () => void;
};

export function CompChangePasswordForm({ isTemporary = false, onDone }: Props) {
  const { message } = App.useApp();
  const [form] = Form.useForm<ChangePasswordPayload>();
  const [isSaving, setIsSaving] = useState(false);
  useRevalidateOnLocale(form);

  const handleFinish = async (values: ChangePasswordPayload) => {
    setIsSaving(true);
    try {
      await session.changePassword(values);
      message.success(translate('login', 'changed'));
      onDone();
    } catch (error) {
      if (!applyFormError(form, error, FIELDS)) {
        message.error(getErrorMessage(error));
      }
      setIsSaving(false);
    }
  };

  return (
    <Form form={form} layout="vertical" requiredMark={false} onFinish={handleFinish}>
      <Form.Item
        name="current_password"
        label={translate('login', isTemporary ? 'temporary_password' : 'current_password')}
        rules={[{ required: true, message: translateError('validation.required') }]}
      >
        <Input.Password autoComplete="current-password" />
      </Form.Item>
      <Form.Item
        name="new_password"
        label={translate('login', 'new_password')}
        extra={translate('login', 'new_password_hint')}
        rules={[
          { required: true, message: translateError('validation.required') },
          { min: PASSWORD_MIN_LENGTH, message: translateError('validation.min_length') },
        ]}
      >
        <Input.Password maxLength={PASSWORD_MAX_LENGTH} autoComplete="new-password" />
      </Form.Item>
      <p className="pb-4 text-(--app-text-muted)">{translate('login', 'change_others')}</p>
      <CompButton block type="primary" htmlType="submit" loading={isSaving}>
        {translate('login', 'change_title')}
      </CompButton>
    </Form>
  );
}
