import { EMAIL_MAX_LENGTH, FULL_NAME_MAX_LENGTH } from '@repo/shared';
import { useRevalidateOnLocale, CompModal } from '@repo/ui';
import { Form, Input } from 'antd';
import { CompRoleSelect } from '@/components/form/user/comp-role-select';
import { useMutationUser } from '@/lib/hooks/user/use-mutation-user';
import { translate, translateError } from '@/locales/translate';
import type { TypeUser } from '@/types/type-user';

type UserValues = { email: string; full_name: string; role_ids: number[] };

type Props = {
  /** null creates a new staff member. */
  editing: TypeUser | null;
  onClose: () => void;
  onCreated?: (created: { name: string; password: string }) => void;
};

/** Mount it only while open: the form takes its initial values from `editing` once. */
export function CompUserFormModal({ editing, onClose, onCreated }: Props) {
  const [form] = Form.useForm<UserValues>();
  const { mutationCreate, mutationUpdate } = useMutationUser(form);
  useRevalidateOnLocale(form);
  const required = { required: true, whitespace: true, message: translateError('validation.required') };

  const handleFinish = ({ role_ids, ...profile }: UserValues) => {
    if (editing) {
      mutationUpdate.mutate(
        { id: editing.id, payload: { ...profile, lock_version: editing.lock_version } },
        { onSuccess: onClose },
      );
      return;
    }
    mutationCreate.mutate(
      { payload: { ...profile, role_ids } },
      {
        onSuccess: ({ data }) => {
          onCreated?.({ name: data.full_name, password: data.temporary_password });
          onClose();
        },
      },
    );
  };

  return (
    <CompModal
      title={translate('user', editing ? 'update' : 'create')}
      okText={translate('common', 'save')}
      confirmLoading={mutationCreate.isPending || mutationUpdate.isPending}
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
          <Input maxLength={FULL_NAME_MAX_LENGTH} />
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
    </CompModal>
  );
}
