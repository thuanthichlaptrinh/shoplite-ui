import { CompCard, useRevalidateOnLocale } from '@repo/ui';
import { Alert, App, Button, Form, Input } from 'antd';
import { useCallback, useRef } from 'react';
import { useNavigate } from 'react-router';
import { CompLeaveGuard } from '@/components/common/comp-leave-guard';
import { CompPermissionField } from '@/components/form/role/comp-permission-field';
import { useCan } from '@/lib/auth/use-session';
import { applyFormError, getErrorMessage } from '@/lib/errors';
import { useRoleMutations } from '@/lib/hooks/role/use-role';
import { ROLE_CODE_PATTERN, toRoleCode } from '@/lib/role-code';
import { translate, translateError } from '@/locales/translate';
import type { TypePermissionGroup, TypeRole, TypeRolePayload } from '@/types/type-role';

const FIELDS = ['name', 'code', 'description', 'permissions'] as const;
const NAME_MAX_LENGTH = 100;
const CODE_MAX_LENGTH = 50;
const DESCRIPTION_MAX_LENGTH = 300;

type RoleValues = TypeRolePayload & { code: string };

type Props = {
  /** null creates a new role. */
  editing: TypeRole | null;
  groups: TypePermissionGroup[];
};

/** Mount it with the loaded role: the form reads it once. */
export function CompRoleForm({ editing, groups }: Props) {
  const { message, modal } = App.useApp();
  const navigate = useNavigate();
  const can = useCan();
  const [form] = Form.useForm<RoleValues>();
  const permissions = Form.useWatch('permissions', form) ?? [];
  const { save } = useRoleMutations();
  const dirty = useRef(false);
  const isDirty = useCallback(() => dirty.current, []);
  useRevalidateOnLocale(form);

  const isLocked = !can('role.manage') || (editing?.is_system ?? false);
  const required = { required: true, whitespace: true, message: translateError('validation.required') };

  const submit = async ({ code, ...payload }: RoleValues) => {
    try {
      await save.mutateAsync({ editing, code, payload: { ...payload, description: payload.description ?? '' } });
      dirty.current = false;
      message.success(translate('role', editing ? 'saved' : 'created'));
      navigate('/roles');
    } catch (error) {
      if (!applyFormError(form, error, FIELDS)) {
        message.error(getErrorMessage(error));
      }
    }
  };

  const handleFinish = (values: RoleValues) => {
    // Changes what other people may do from one moment to the next, so say how many.
    if (editing && editing.user_count > 0) {
      modal.confirm({
        title: translate('role', 'save_confirm'),
        content: translate('role', 'save_hint', { count: editing.user_count }),
        okText: translate('common', 'save'),
        cancelText: translate('common', 'cancel'),
        onOk: () => submit(values),
      });
      return;
    }
    void submit(values);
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
                maxLength={NAME_MAX_LENGTH}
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
              <Input maxLength={CODE_MAX_LENGTH} disabled={isLocked || editing !== null} />
            </Form.Item>
          </div>
          <Form.Item className="mb-0!" name="description" label={translate('role', 'description')}>
            <Input maxLength={DESCRIPTION_MAX_LENGTH} />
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
          <Button disabled={save.isPending} onClick={() => navigate('/roles')}>
            {translate('common', isLocked ? 'close' : 'cancel')}
          </Button>
          {isLocked ? null : (
            <Button type="primary" htmlType="submit" loading={save.isPending}>
              {translate('common', 'save')}
            </Button>
          )}
        </div>
      </div>
    </Form>
  );
}
