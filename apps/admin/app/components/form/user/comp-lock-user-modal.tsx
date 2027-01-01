import { App, Form, Input, Modal } from 'antd';
import { applyFormError, getErrorMessage } from '@/lib/errors';
import { useUserMutations } from '@/lib/hooks/user/use-user';
import { translate, translateError } from '@/locales/translate';
import type { TypeUser } from '@/types/type-user';

const REASON_MAX_LENGTH = 200;

/** Mount it only while open. */
export function CompLockUserModal({ user, onClose }: { user: TypeUser; onClose: () => void }) {
  const { message } = App.useApp();
  const [form] = Form.useForm<{ reason: string }>();
  const { lock } = useUserMutations();

  const handleFinish = async ({ reason }: { reason: string }) => {
    try {
      await lock.mutateAsync({ user, reason });
      message.success(translate('user', 'locked', { name: user.full_name }));
      onClose();
    } catch (error) {
      if (!applyFormError(form, error, ['reason'])) {
        message.error(getErrorMessage(error));
      }
    }
  };

  return (
    <Modal
      open
      title={translate('user', 'lock_title', { name: user.full_name })}
      okText={translate('user', 'lock')}
      okButtonProps={{ danger: true }}
      cancelText={translate('common', 'cancel')}
      confirmLoading={lock.isPending}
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
    </Modal>
  );
}
