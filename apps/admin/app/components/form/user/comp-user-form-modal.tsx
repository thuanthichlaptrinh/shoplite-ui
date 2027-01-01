import { useRevalidateOnLocale } from '@repo/ui';
import { App, Form, Input, Modal } from 'antd';
import { CompRoleSelect } from '@/components/form/user/comp-role-select';
import { applyFormError, getErrorMessage } from '@/lib/errors';
import { useUserMutations } from '@/lib/hooks/user/use-user';
import { translate, translateError } from '@/locales/translate';
import type { TypeUser } from '@/types/type-user';

const FIELDS = ['email', 'full_name', 'role_ids'] as const;
const EMAIL_MAX_LENGTH = 254;
const NAME_MAX_LENGTH = 100;

type UserValues = { email: string; full_name: string; role_ids: number[] };

type Props = {
  /** null creates a new staff member. */
  editing: TypeUser | null;
  onClose: () => void;
  onCreated?: (created: { name: string; password: string }) => void;
};

/** Mount it only while open: the form takes its initial values from `editing` once. */
export function CompUserFormModal({ editing, onClose, onCreated }: Props) {
  const { message } = App.useApp();
  const [form] = Form.useForm<UserValues>();
  const { create, update } = useUserMutations();
  useRevalidateOnLocale(form);
  const required = { required: true, whitespace: true, message: translateError('validation.required') };

  const handleFinish = async ({ role_ids, ...profile }: UserValues) => {
    try {
      if (editing) {
        await update.mutateAsync({ user: editing, payload: profile });
        message.success(translate('user', 'saved'));
      } else {
        const { data } = await create.mutateAsync({ ...profile, role_ids });
        message.success(translate('user', 'created'));
        onCreated?.({ name: data.full_name, password: data.temporary_password });
      }
      onClose();
    } catch (error) {
      if (!applyFormError(form, error, FIELDS)) {
        message.error(getErrorMessage(error));
      }
    }
  };

  return (
    <Modal
      open
      title={translate('user', editing ? 'update' : 'create')}
      okText={translate('common', 'save')}
      cancelText={translate('common', 'cancel')}
      confirmLoading={create.isPending || update.isPending}
      onOk={form.submit}
      onCancel={onClose}
    >
      <Form
        form={form}
        layout="vertical"
        initialValues={editing ? { email: editing.email, full_name: editing.full_name } : undefined}
        onFinish={handleFinish}
      >
        <Form.Item name="full_name" label={translate('user', 'full_name')} rules={[required]}>
          <Input maxLength={NAME_MAX_LENGTH} />
        </Form.Item>
        <Form.Item
          name="email"
          label={translate('user', 'email')}
          rules={[required, { type: 'email', message: translateError('validation.email') }]}
        >
          <Input maxLength={EMAIL_MAX_LENGTH} autoComplete="off" />
        </Form.Item>
        {editing ? null : (
          <Form.Item
            name="role_ids"
            label={translate('user', 'roles')}
            extra={translate('user', 'roles_hint')}
            rules={[{ required: true, message: translateError('validation.required') }]}
          >
            <CompRoleSelect />
          </Form.Item>
        )}
      </Form>
    </Modal>
  );
}
