import { CompCard, useRevalidateOnLocale, CompLeaveGuard, CompButton, useConfirm } from '@repo/ui';
import { Alert, Form, Input } from 'antd';
import { useCallback, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import {
  ROLE_NAME_MAX_LENGTH,
  ROLE_CODE_MAX_LENGTH,
  ROLE_DESCRIPTION_MAX_LENGTH,
  ROLE_CODE_PATTERN,
} from '@/components/form/role/constants';
import { CompPermissionField } from '@/components/form/role/comp-permission-field';
import { useCan } from '@/lib/auth/use-session';
import { useMutationRole } from '@/lib/hooks/role/use-mutation-role';
import { toRoleCode } from '@/lib/role-code';
import { translate, translateError } from '@/locales/translate';
import type { TypePermissionGroup, TypeRole, TypeRoleSaveRequest } from '@/types/type-role';

type RoleValues = TypeRoleSaveRequest & { code: string };

type Props = {
  /** null creates a new role. */
  editing: TypeRole | null;
  groups: TypePermissionGroup[];
};

/** Mount it with the loaded role: the form reads it once. */
export function CompRoleForm({ editing: latest, groups }: Props) {
  // A background reload must not replace lock_version under what is being typed, or the change of someone else would be
  // overwritten without a warning.
  const [editing] = useState(latest);
  const confirm = useConfirm();
  const navigate = useNavigate();
  const can = useCan();
  const [form] = Form.useForm<RoleValues>();
  const permissions = Form.useWatch('permissions', form) ?? [];
  const { mutationCreate, mutationUpdate } = useMutationRole(form);
  const dirty = useRef(false);
  const isDirty = useCallback(() => dirty.current, []);
  useRevalidateOnLocale(form);

  const isLocked = !can('role.manage') || (editing?.is_system ?? false);
  const required = { required: true, whitespace: true, message: translateError('validation.required') };

  const submit = async ({ code, ...values }: RoleValues) => {
    const payload = { ...values, description: values.description ?? '' };
    await (editing
      ? mutationUpdate.mutateAsync({ id: editing.id, payload: { ...payload, lock_version: editing.lock_version } })
      : mutationCreate.mutateAsync({ payload: { ...payload, code } }));
    dirty.current = false;
    navigate('/roles');
  };

  const handleFinish = (values: RoleValues) => {
    // Changes what other people may do from one moment to the next, so say how many.
    if (editing && editing.user_count > 0) {
      confirm({
        title: translate('role', 'save_confirm'),
        content: translate('role', 'save_hint', { count: editing.user_count }),
        okText: translate('common', 'save'),
        onOk: () => submit(values),
      });
      return;
    }
    // A failure is reported by the hook, and the form stays open.
    submit(values).catch(() => undefined);
  };

  return (
    <Form
      form={form}
      layout="vertical"
      disabled={isLocked}
      initialValues={editing ?? { name: '', code: '', description: '', permissions: [] }}
      onValuesChange={() => {
        dirty.current = true;
      }}
      onFinish={handleFinish}
    >
      <div className="flex flex-col gap-5">
        {editing?.is_system ? <Alert showIcon type="info" title={translate('role', 'system_hint')} /> : null}
        <CompCard>
          <div className="grid gap-x-5 md:grid-cols-2">
            <Form.Item name="name" label={translate('role', 'name')} rules={[required]}>
              <Input
                maxLength={ROLE_NAME_MAX_LENGTH}
                onChange={(event) => {
                  if (!editing && !form.isFieldTouched('code')) {
                    form.setFieldValue('code', toRoleCode(event.target.value));
                  }
                }}
              />
            </Form.Item>
            <Form.Item
              name="code"
              label={translate('role', 'code')}
              extra={translate('role', 'code_hint')}
              rules={[required, { pattern: ROLE_CODE_PATTERN, message: translateError('validation.role_code') }]}
            >
              <Input maxLength={ROLE_CODE_MAX_LENGTH} disabled={isLocked || editing !== null} />
            </Form.Item>
          </div>
          <Form.Item className="mb-0!" name="description" label={translate('role', 'description')}>
            <Input maxLength={ROLE_DESCRIPTION_MAX_LENGTH} />
          </Form.Item>
        </CompCard>
        <CompCard
          title={translate('role', 'permissions')}
          extra={
            <span className="text-(--app-text-muted)">
              {translate('role', 'selected', { count: permissions.length })}
            </span>
          }
        >
          <Form.Item
            className="mb-0!"
            name="permissions"
            rules={[{ required: true, type: 'array', message: translateError('validation.required') }]}
          >
            <CompPermissionField groups={groups} disabled={isLocked} canGive={can} />
          </Form.Item>
        </CompCard>
        <CompLeaveGuard isDirty={isDirty} />
        <div className="sticky bottom-0 z-10 flex justify-end gap-2 border-t border-(--app-border) bg-(--app-bg-card) py-4">
          <CompButton
            disabled={mutationCreate.isPending || mutationUpdate.isPending}
            onClick={() => navigate('/roles')}
          >
            {translate('common', isLocked ? 'close' : 'cancel')}
          </CompButton>
          {isLocked ? null : (
            <CompButton type="primary" htmlType="submit" loading={mutationCreate.isPending || mutationUpdate.isPending}>
              {translate('common', 'save')}
            </CompButton>
          )}
        </div>
      </div>
    </Form>
  );
}
