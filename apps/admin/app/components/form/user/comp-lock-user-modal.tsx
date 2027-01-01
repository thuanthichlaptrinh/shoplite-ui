import { CompModal } from '@repo/ui';
import { REASON_MAX_LENGTH } from '@repo/shared';
import { Form, Input } from 'antd';
import { useMutationUser } from '@/lib/hooks/user/use-mutation-user';
import { translate, translateError } from '@/locales/translate';
import type { TypeUser } from '@/types/type-user';

/** Mount it only while open. */
export function CompLockUserModal({ user, onClose }: { user: TypeUser; onClose: () => void }) {
  const [form] = Form.useForm<{ reason: string }>();
  const { mutationLock } = useMutationUser(form);

  const handleFinish = ({ reason }: { reason: string }) =>
    mutationLock.mutate({ user, reason }, { onSuccess: onClose });

  return (
    <CompModal
      title={translate('user', 'lock_title', { name: user.full_name })}
      okText={translate('user', 'lock')}
      danger
      confirmLoading={mutationLock.isPending}
      onOk={form.submit}
      onCancel={onClose}
    >
      <p className="pb-4 text-(--app-text-muted)">{translate('user', 'lock_hint')}</p>
      <Form form={form} layout="vertical" onFinish={handleFinish}>
        <Form.Item
          name="reason"
          label={translate('user', 'reason')}
          extra={translate('user', 'reason_hint')}
          rules={[{ required: true, whitespace: true, message: translateError('validation.required') }]}
        >
          <Input.TextArea showCount rows={3} maxLength={REASON_MAX_LENGTH} />
        </Form.Item>
      </Form>
    </CompModal>
  );
}
